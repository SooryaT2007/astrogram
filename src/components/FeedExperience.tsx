"use client";

import { useMemo, useState } from "react";
import {
  Flame,
  Orbit,
  Plus,
  Radio,
  ShieldCheck,
  Sparkles,
  Telescope,
} from "lucide-react";
import { PostCard } from "@/components/PostCard";
import { PostComposerDialog } from "@/components/PostComposerDialog";
import { CommentsDialog } from "@/components/CommentsDialog";
import { ModalDialog } from "@/components/ModalDialog";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import {
  POST_CATEGORIES,
  type AstroPost,
  type AstroProfile,
  type FeedType,
} from "@/types/astrospace";

interface FeedExperienceProps {
  feedType: FeedType;
  initialPosts: AstroPost[];
  profile: AstroProfile | null;
  isConfigured: boolean;
  isR2Ready: boolean;
}

export function FeedExperience({
  feedType,
  initialPosts,
  profile,
  isConfigured,
  isR2Ready,
}: FeedExperienceProps) {
  const [posts, setPosts] = useState<AstroPost[]>(initialPosts);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [composerOpen, setComposerOpen] = useState(false);
  const [activeCommentPost, setActiveCommentPost] = useState<AstroPost | null>(null);
  const [lightboxPost, setLightboxPost] = useState<AstroPost | null>(null);
  const [authPromptOpen, setAuthPromptOpen] = useState(false);

  const isAdmin = profile?.role === "admin";
  const canCompose =
    feedType === "community" || (feedType === "trending" && isAdmin);

  const filteredPosts = useMemo(() => {
    if (selectedCategory === "All") return posts;
    return posts.filter((post) => post.category === selectedCategory);
  }, [posts, selectedCategory]);

  const handleComposeClick = () => {
    if (isConfigured && !profile) {
      setAuthPromptOpen(true);
      return;
    }
    setComposerOpen(true);
  };

  const handleLike = async (postId: string) => {
    if (isConfigured && !profile) {
      setAuthPromptOpen(true);
      return;
    }

    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const nextLiked = !post.viewer_has_liked;
        return {
          ...post,
          viewer_has_liked: nextLiked,
          likes_count: Math.max(0, post.likes_count + (nextLiked ? 1 : -1)),
        };
      })
    );

    if (isConfigured) {
      await fetch(`/api/posts/${postId}/like`, { method: "POST" });
    }
  };

  const handleBookmark = async (postId: string) => {
    if (isConfigured && !profile) {
      setAuthPromptOpen(true);
      return;
    }

    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? { ...post, viewer_has_bookmarked: !post.viewer_has_bookmarked }
          : post
      )
    );

    if (isConfigured) {
      await fetch(`/api/posts/${postId}/bookmark`, { method: "POST" });
    }
  };

  const handleDelete = async (postId: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    if (isConfigured) {
      await fetch(`/api/posts/${postId}`, { method: "DELETE" });
    }
  };

  const handleCommentAdded = (postId: string) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? { ...post, comments_count: post.comments_count + 1 }
          : post
      )
    );
  };

  return (
    <div className="space-y-4 px-3 pt-4">
      {/* Tab Hero Banner */}
      {feedType === "trending" ? (
        <section className="relative overflow-hidden rounded-3xl border border-cyan-400/25 bg-gradient-to-br from-[#101c3a] via-[#131136] to-[#0a0f22] p-4 shadow-[0_14px_40px_rgba(34,211,238,0.12)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-cyan-300 uppercase">
                <Radio className="h-3 w-3 animate-pulse" />
                Mission Control
              </span>
              <h1 className="font-display mt-2.5 text-xl font-bold tracking-tight text-white">
                Trending Cosmic Dispatches
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                Curated by Astrospace Admins — live solar watches, JWST releases, and peak meteor events.
              </p>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400/20 to-violet-500/25 text-cyan-300">
              <Flame className="h-5 w-5" />
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="font-mono-tech rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[10px] text-emerald-200">
              Kp Index: 6.7 Watch
            </span>
            <span className="font-mono-tech rounded-full border border-violet-400/25 bg-violet-400/10 px-2.5 py-1 text-[10px] text-violet-200">
              Official Admin Feed
            </span>
          </div>
        </section>
      ) : (
        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0e1630]/90 via-[#121029]/85 to-[#090d1c]/90 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/30 bg-violet-500/10 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-violet-200 uppercase">
                <Orbit className="h-3 w-3" />
                Community Sky Log
              </span>
              <h1 className="font-display mt-2 text-xl font-bold tracking-tight text-white">
                Explore Stargazer Captures
              </h1>
              <p className="mt-0.5 text-xs text-slate-400">
                Deep-sky stacks, planetary seeing & telescope rigs shared by explorers.
              </p>
            </div>
            <button
              type="button"
              onClick={handleComposeClick}
              className="flex h-11 shrink-0 items-center gap-1.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-violet-500 px-3.5 text-xs font-bold text-slate-950 shadow-[0_6px_24px_rgba(34,211,238,0.28)] transition hover:brightness-110 active:scale-95"
            >
              <Plus className="h-4 w-4" />
              <span>Post</span>
            </button>
          </div>
        </section>
      )}

      {/* Horizontal Category Filter Pills */}
      <div className="no-scrollbar -mx-3 flex items-center gap-2 overflow-x-auto px-3 pb-1">
        {["All", ...POST_CATEGORIES].map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-9 shrink-0 rounded-full px-3.5 text-xs font-medium transition active:scale-95 ${
                active
                  ? "bg-white text-slate-950 shadow-[0_4px_16px_rgba(255,255,255,0.2)]"
                  : "border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/10"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Feed Cards */}
      {filteredPosts.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-[#0b1123]/70 px-6 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 text-cyan-300">
            <Telescope className="h-6 w-6" />
          </div>
          <h2 className="font-display mt-3 text-base font-semibold text-white">
            No {selectedCategory !== "All" ? selectedCategory : ""} captures yet
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            {canCompose
              ? "Be the first explorer to beam an observation into this sector."
              : "Check back soon for new official Mission Control dispatches."}
          </p>
          {canCompose && (
            <button
              type="button"
              onClick={handleComposeClick}
              className="mt-4 inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-violet-500 px-4 py-2.5 text-xs font-bold text-slate-950"
            >
              <Sparkles className="h-4 w-4" />
              Upload Capture
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              viewerId={profile?.id ?? null}
              viewerIsAdmin={isAdmin}
              onLike={handleLike}
              onBookmark={handleBookmark}
              onOpenComments={(p) => setActiveCommentPost(p)}
              onOpenMedia={(p) => setLightboxPost(p)}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Floating Cosmic Compose FAB (Mobile thumb zone) */}
      {canCompose && (
        <div className="pointer-events-none fixed bottom-24 left-1/2 z-20 flex w-full max-w-[480px] -translate-x-1/2 justify-end px-4">
          <button
            type="button"
            onClick={handleComposeClick}
            aria-label={
              feedType === "trending"
                ? "Publish admin dispatch"
                : "Upload new capture"
            }
            className="pointer-events-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-cyan-400 via-sky-400 to-violet-500 text-slate-950 shadow-[0_12px_36px_rgba(34,211,238,0.42)] ring-2 ring-white/25 transition hover:scale-105 active:scale-95"
          >
            {feedType === "trending" ? (
              <ShieldCheck className="h-6 w-6" />
            ) : (
              <Plus className="h-6 w-6" />
            )}
          </button>
        </div>
      )}

      {/* Post Composer Dialog */}
      <PostComposerDialog
        open={composerOpen}
        onClose={() => setComposerOpen(false)}
        feedType={feedType}
        isConfigured={isConfigured}
        isR2Ready={isR2Ready}
        defaultEquipment={profile?.telescope ?? ""}
        onCreated={(created) => setPosts((prev) => [created, ...prev])}
      />

      {/* Comments Sheet Dialog */}
      <CommentsDialog
        post={activeCommentPost}
        onClose={() => setActiveCommentPost(null)}
        viewerId={profile?.id ?? null}
        isConfigured={isConfigured}
        onCommentAdded={handleCommentAdded}
      />

      {/* Media Lightbox Dialog */}
      <ModalDialog
        open={Boolean(lightboxPost)}
        onClose={() => setLightboxPost(null)}
        titleId="lightbox-dialog-title"
        title={lightboxPost?.target_object ?? lightboxPost?.title ?? "Deep Sky Frame"}
        subtitle={lightboxPost?.equipment ?? undefined}
      >
        {lightboxPost?.media_url && (
          <div className="space-y-3">
            <img
              src={lightboxPost.media_url}
              alt={lightboxPost.target_object ?? "Cosmic capture"}
              className="max-h-[68dvh] w-full rounded-2xl object-contain"
            />
            <p className="text-xs leading-relaxed text-slate-300">
              {lightboxPost.caption}
            </p>
          </div>
        )}
      </ModalDialog>

      {/* Sign-In Prompt Dialog */}
      <ModalDialog
        open={authPromptOpen}
        onClose={() => setAuthPromptOpen(false)}
        titleId="auth-prompt-title"
        title="Join Astrospace"
        subtitle="Sign in with Google to upload captures, react, and sync your telescope profile."
      >
        <div className="space-y-4">
          <GoogleSignInButton
            isConfigured={isConfigured}
            nextPath={feedType === "trending" ? "/trending" : "/"}
          />
          <p className="text-center text-[11px] text-slate-400">
            Powered by Supabase Google OAuth · Media stored on Cloudflare R2
          </p>
        </div>
      </ModalDialog>
    </div>
  );
}
