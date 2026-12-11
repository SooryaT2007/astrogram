"use client";

import { useState } from "react";
import { ImagePlus, Loader2, Sparkles, UploadCloud, X } from "lucide-react";
import { ModalDialog } from "@/components/ModalDialog";
import type { AstroPost, FeedType } from "@/types/astrospace";

interface PostComposerDialogProps {
  open: boolean;
  onClose: () => void;
  feedType: FeedType;
  isConfigured: boolean;
  isR2Ready: boolean;
  isAdmin?: boolean;
  onCreated: (post: AstroPost) => void;
}

export function PostComposerDialog({
  open,
  onClose,
  feedType,
  isConfigured,
  isR2Ready,
  isAdmin = false,
  onCreated,
}: PostComposerDialogProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusText, setStatusText] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0];
    if (!picked) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(picked);
    setPreviewUrl(URL.createObjectURL(picked));
    setErrorMsg(null);
  };

  const clearMedia = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    clearMedia();
    setErrorMsg(null);
    setStatusText(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!title.trim()) {
      setErrorMsg("Add a title before publishing.");
      return;
    }

    if (!description.trim()) {
      setErrorMsg("Add a description before publishing.");
      return;
    }

    if (!isConfigured) {
      setErrorMsg(
        "Connect Supabase and Cloudflare R2 in .env.local to publish live posts."
      );
      return;
    }

    setSubmitting(true);
    try {
      let mediaUrl: string | null = null;
      let mediaKey: string | null = null;
      let mediaType: "image" | "video" | null = null;

      if (file) {
        if (!isR2Ready) {
          throw new Error(
            "Cloudflare R2 credentials are not configured yet."
          );
        }

        setStatusText("Requesting Cloudflare R2 upload ticket...");
        let directUploaded = false;

        try {
          const presignRes = await fetch("/api/upload/presign", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contentType: file.type,
              fileSize: file.size,
            }),
          });

          if (presignRes.ok) {
            const presignData = await presignRes.json();
            setStatusText("Uploading image to Cloudflare R2...");
            const uploadRes = await fetch(presignData.uploadUrl, {
              method: "PUT",
              headers: {
                "Content-Type": file.type,
              },
              body: file,
            });

            if (uploadRes.ok) {
              mediaUrl = presignData.publicUrl;
              mediaKey = presignData.objectKey;
              mediaType = presignData.mediaType;
              directUploaded = true;
            }
          }
        } catch {
          // Fall back to server-side R2 upload if direct CORS preflight is blocked
        }

        if (!directUploaded) {
          setStatusText("Uploading image via server to Cloudflare R2...");
          const formData = new FormData();
          formData.append("file", file);

          const relayRes = await fetch("/api/upload", {
            method: "POST",
            body: formData,
          });
          const relayData = await relayRes.json();
          if (!relayRes.ok) {
            throw new Error(
              relayData.error ??
                "R2 upload failed. Check your R2 credentials and bucket CORS policy."
            );
          }

          mediaUrl = relayData.publicUrl;
          mediaKey = relayData.objectKey;
          mediaType = relayData.mediaType;
        }
      }

      const targetFeed: FeedType = isAdmin ? "trending" : feedType;

      setStatusText("Publishing post...");
      const postRes = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          feedType: targetFeed,
          title: title.trim(),
          caption: description.trim(),
          mediaUrl,
          mediaKey,
          mediaType,
        }),
      });

      const postData = await postRes.json();
      if (!postRes.ok) {
        throw new Error(postData.error ?? "Could not publish post.");
      }

      onCreated(postData.post);
      resetForm();
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setSubmitting(false);
      setStatusText(null);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      titleId="composer-dialog-title"
      title={isAdmin ? "New Trending Post" : "New Community Post"}
      subtitle={
        isAdmin
          ? "Publishes directly to Trending"
          : "Share a title, description & image"
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="post-title"
            className="mb-1.5 block text-xs font-medium text-slate-300"
          >
            Title
          </label>
          <input
            id="post-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Andromeda Galaxy Core"
            maxLength={120}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="post-description"
            className="mb-1.5 block text-xs font-medium text-slate-300"
          >
            Description
          </label>
          <textarea
            id="post-description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Write your description..."
            maxLength={2000}
            className="w-full resize-none rounded-2xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
          />
        </div>

        {/* Image / Media Picker */}
        <div>
          {previewUrl ? (
            <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-black">
              {file?.type.startsWith("video/") ? (
                <video
                  src={previewUrl}
                  controls
                  className="max-h-56 w-full object-cover"
                />
              ) : (
                <img
                  src={previewUrl}
                  alt="Selected capture preview"
                  className="max-h-56 w-full object-cover"
                />
              )}
              <button
                type="button"
                onClick={clearMedia}
                aria-label="Remove image"
                className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-md hover:bg-black"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/25 bg-white/[0.03] px-4 py-5 text-center transition hover:bg-white/[0.06]">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-cyan-300">
                <ImagePlus className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">Attach Image</p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  JPG, PNG, WebP, AVIF, or GIF
                </p>
              </div>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,image/gif,video/mp4,video/webm,video/quicktime"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          )}
        </div>

        {statusText && (
          <div className="flex items-center gap-2 rounded-xl border border-cyan-400/25 bg-cyan-400/10 px-3 py-2 text-xs text-cyan-200">
            <UploadCloud className="h-4 w-4 shrink-0 animate-pulse" />
            <span>{statusText}</span>
          </div>
        )}

        {errorMsg && (
          <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
            {errorMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-white via-cyan-100 to-cyan-300 px-5 py-3 text-sm font-bold text-black shadow-[0_8px_30px_rgba(255,255,255,0.16)] transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          <span>{submitting ? "Uploading..." : "Publish Post"}</span>
        </button>
      </form>
    </ModalDialog>
  );
}
