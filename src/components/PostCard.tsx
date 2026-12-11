"use client";

import { useState } from "react";
import {
  Bookmark,
  MessageCircle,
  Pin,
  Share2,
  ShieldCheck,
  Sparkles,
  Telescope,
  Trash2,
} from "lucide-react";
import type { AstroPost } from "@/types/astrospace";

interface PostCardProps {
  post: AstroPost;
  viewerId: string | null;
  viewerIsAdmin?: boolean;
  onLike: (postId: string) => void;
  onBookmark: (postId: string) => void;
  onOpenComments: (post: AstroPost) => void;
  onOpenMedia: (post: AstroPost) => void;
  onDelete?: (postId: string) => void;
}

function formatRelativeTime(isoDate: string): string {
  const diffSeconds = Math.max(
    1,
    Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000)
  );
  if (diffSeconds < 60) return "just now";
  const mins = Math.floor(diffSeconds / 60);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d`;
  return new Date(isoDate).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function PostCard({
  post,
  viewerId,
  viewerIsAdmin,
  onLike,
  onBookmark,
  onOpenComments,
  onOpenMedia,
  onDelete,
}: PostCardProps) {
  const [copied, setCopied] = useState(false);
  const isAdminPost = post.feed_type === "trending" || post.author.role === "admin";
  const canDelete =
    Boolean(onDelete) &&
    Boolean(viewerId) &&
    (viewerId === post.author_id || Boolean(viewerIsAdmin));

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}${
      post.feed_type === "trending" ? "/trending" : "/"
    }#post-${post.id}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: post.title ?? post.target_object ?? "Astrospace Capture",
          text: post.caption.slice(0, 110),
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled native share sheet
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <article
      id={`post-${post.id}`}
      className={`group overflow-hidden rounded-3xl border backdrop-blur-xl transition-colors ${
        isAdminPost
          ? "border-cyan-400/25 bg-gradient-to-b from-[#0d1730]/85 to-[#080d1e]/90 shadow-[0_12px_40px_rgba(34,211,238,0.08)]"
          : "border-white/10 bg-[#0b1123]/80"
      }`}
    >
      {/* Card Header */}
      <div className="flex items-center justify-between gap-3 px-4 pt-4 pb-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={`relative h-10 w-10 shrink-0 rounded-full p-[1.5px] ${
              isAdminPost
                ? "bg-gradient-to-tr from-cyan-400 via-violet-500 to-amber-300"
                : "bg-white/15"
            }`}
          >
            {post.author.avatar_url ? (
              <img
                src={post.author.avatar_url}
                alt={post.author.full_name ?? "Explorer"}
                className="h-full w-full rounded-full bg-[#070b18] object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-full bg-[#0c1328] text-xs font-bold text-cyan-200">
                {(post.author.full_name ?? "A").slice(0, 1).toUpperCase()}
              </div>
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-sm font-semibold text-white">
                {post.author.full_name ?? "Cosmic Explorer"}
              </span>
              {isAdminPost && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-cyan-400/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                  <ShieldCheck className="h-3 w-3" />
                  Admin
                </span>
              )}
              {post.is_pinned && (
                <Pin className="h-3 w-3 shrink-0 text-amber-300" />
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <span className="truncate">
                @{post.author.username ?? "stargazer"}
              </span>
              <span>·</span>
              <span className="shrink-0">{formatRelativeTime(post.created_at)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-medium tracking-wide text-slate-300">
            {post.category}
          </span>
          {canDelete && (
            <button
              type="button"
              onClick={() => onDelete?.(post.id)}
              aria-label="Delete post"
              className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Optional Headline (especially for Admin Trending dispatches) */}
      {post.title && (
        <h2 className="font-display px-4 pb-1.5 text-base leading-snug font-bold tracking-tight text-white">
          {post.title}
        </h2>
      )}

      {/* Caption */}
      <p className="px-4 pb-3 text-sm leading-relaxed text-slate-200/95">
        {post.caption}
      </p>

      {/* Media Frame */}
      {post.media_url && (
        <div className="relative mx-3 overflow-hidden rounded-2xl border border-white/10 bg-[#03050c]">
          {post.media_type === "video" ? (
            <video
              src={post.media_url}
              controls
              playsInline
              preload="metadata"
              className="max-h-[420px] w-full object-cover"
            />
          ) : (
            <button
              type="button"
              onClick={() => onOpenMedia(post)}
              className="block w-full text-left focus:outline-none"
              aria-label={`Inspect ${post.target_object ?? "astrophotography"}`}
            >
              <img
                src={post.media_url}
                alt={post.target_object ?? post.title ?? "Space capture"}
                loading="lazy"
                className="aspect-[5/4] w-full object-cover transition duration-500 group-hover:scale-[1.015]"
              />
            </button>
          )}

          {/* Telemetry Overlay Pills */}
          {(post.target_object || post.bortle_class) && (
            <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 flex flex-wrap items-center justify-between gap-2">
              {post.target_object ? (
                <span className="font-mono-tech rounded-full border border-white/15 bg-[#04060d]/75 px-2.5 py-1 text-[10px] font-medium text-cyan-200 backdrop-blur-md">
                  {post.target_object}
                </span>
              ) : (
                <span />
              )}
              {post.bortle_class && (
                <span className="font-mono-tech rounded-full border border-violet-400/25 bg-[#04060d]/75 px-2.5 py-1 text-[10px] font-medium text-violet-200 backdrop-blur-md">
                  Bortle {post.bortle_class}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Equipment Pill */}
      {post.equipment && (
        <div className="px-4 pt-3">
          <div className="inline-flex max-w-full items-center gap-1.5 rounded-xl border border-white/[0.07] bg-white/[0.03] px-2.5 py-1.5 text-[11px] text-slate-300">
            <Telescope className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
            <span className="truncate">{post.equipment}</span>
          </div>
        </div>
      )}

      {/* Action Bar */}
      <div className="flex items-center justify-between px-3 py-2.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onLike(post.id)}
            className={`flex min-h-10 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition active:scale-95 ${
              post.viewer_has_liked
                ? "bg-fuchsia-500/15 text-fuchsia-300"
                : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
            }`}
          >
            <Sparkles
              className={`h-4 w-4 ${
                post.viewer_has_liked ? "fill-fuchsia-400 text-fuchsia-300" : ""
              }`}
            />
            <span>{post.likes_count}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenComments(post)}
            className="flex min-h-10 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-slate-400 transition hover:bg-white/5 hover:text-slate-200 active:scale-95"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{post.comments_count}</span>
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onBookmark(post.id)}
            aria-label={post.viewer_has_bookmarked ? "Remove bookmark" : "Bookmark post"}
            className={`flex h-10 w-10 items-center justify-center rounded-full transition active:scale-95 ${
              post.viewer_has_bookmarked
                ? "bg-cyan-400/15 text-cyan-300"
                : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
            }`}
          >
            <Bookmark
              className={`h-4 w-4 ${
                post.viewer_has_bookmarked ? "fill-cyan-300" : ""
              }`}
            />
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label="Share post"
            className="flex h-10 items-center gap-1 rounded-full px-2.5 text-xs text-slate-400 transition hover:bg-white/5 hover:text-slate-200 active:scale-95"
          >
            <Share2 className="h-4 w-4" />
            {copied && <span className="text-[10px] text-cyan-300">Copied</span>}
          </button>
        </div>
      </div>
    </article>
  );
}
