"use client";

import { useEffect, useState } from "react";
import { Loader2, Send, ShieldCheck } from "lucide-react";
import { ModalDialog } from "@/components/ModalDialog";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import type { AstroComment, AstroPost } from "@/types/astrospace";

interface CommentsDialogProps {
  post: AstroPost | null;
  onClose: () => void;
  viewerId: string | null;
  isConfigured: boolean;
  onCommentAdded: (postId: string) => void;
}

export function CommentsDialog({
  post,
  onClose,
  viewerId,
  isConfigured,
  onCommentAdded,
}: CommentsDialogProps) {
  const [comments, setComments] = useState<AstroComment[]>([]);
  const [loadedPostId, setLoadedPostId] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loading = Boolean(post) && loadedPostId !== post?.id;

  useEffect(() => {
    if (!post) return;
    let active = true;

    fetch(`/api/posts/${post.id}/comments`)
      .then((res) => res.json())
      .then((data) => {
        if (active) {
          setComments(data.comments ?? []);
          setError(null);
          setLoadedPostId(post.id);
        }
      })
      .catch(() => {
        if (active) {
          setError("Could not load transmission log.");
          setLoadedPostId(post.id);
        }
      });

    return () => {
      active = false;
    };
  }, [post]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post || !text.trim()) return;
    setError(null);

    if (!isConfigured) {
      const localComment: AstroComment = {
        id: `preview-${Date.now()}`,
        post_id: post.id,
        author_id: "preview-user",
        body: text.trim(),
        created_at: new Date().toISOString(),
        author: {
          id: "preview-user",
          username: "you_preview",
          full_name: "Preview Explorer",
          avatar_url: null,
          role: "member",
        },
      };
      setComments((prev) => [...prev, localComment]);
      onCommentAdded(post.id);
      setText("");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/posts/${post.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Could not post comment.");
      }
      setComments((prev) => [...prev, data.comment]);
      onCommentAdded(post.id);
      setText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send comment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalDialog
      open={Boolean(post)}
      onClose={onClose}
      titleId="comments-dialog-title"
      title="Comms Channel"
      subtitle={
        post?.target_object
          ? `Discussing ${post.target_object}`
          : "Community observations & replies"
      }
    >
      <div className="space-y-4">
        <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
          {loading ? (
            <div className="flex items-center justify-center py-8 text-xs text-slate-400">
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-cyan-400" />
              Loading replies...
            </div>
          ) : comments.length === 0 ? (
            <p className="rounded-2xl border border-white/5 bg-white/[0.03] px-4 py-6 text-center text-xs text-slate-400">
              No comments yet. Start the cosmic discussion below.
            </p>
          ) : (
            comments.map((comment) => (
              <div
                key={comment.id}
                className="flex gap-2.5 rounded-2xl border border-white/[0.06] bg-white/[0.03] p-3"
              >
                {comment.author.avatar_url ? (
                  <img
                    src={comment.author.avatar_url}
                    alt={comment.author.full_name ?? "User"}
                    className="h-8 w-8 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-500/25 text-xs font-bold text-violet-200">
                    {(comment.author.full_name ?? "E").slice(0, 1)}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-xs font-semibold text-white">
                      {comment.author.full_name ?? "Explorer"}
                    </span>
                    {comment.author.role === "admin" && (
                      <ShieldCheck className="h-3.5 w-3.5 text-cyan-300" />
                    )}
                    <span className="truncate text-[11px] text-slate-500">
                      @{comment.author.username ?? "stargazer"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-200">
                    {comment.body}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {error && (
          <p className="rounded-xl border border-rose-400/25 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
            {error}
          </p>
        )}

        {isConfigured && !viewerId ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 text-center">
            <p className="mb-3 text-xs text-slate-300">
              Sign in with Google to join the conversation.
            </p>
            <GoogleSignInButton
              isConfigured={isConfigured}
              nextPath="/"
              label="Sign in with Google"
            />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Ask about exposure, gear, or sky conditions..."
              maxLength={800}
              className="min-h-11 flex-1 rounded-2xl border border-white/12 bg-white/5 px-3.5 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting || !text.trim()}
              aria-label="Send comment"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-400 to-violet-500 text-slate-950 transition hover:brightness-110 active:scale-95 disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </form>
        )}
      </div>
    </ModalDialog>
  );
}
