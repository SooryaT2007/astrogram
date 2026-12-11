"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, ShieldCheck, Sparkles, Telescope } from "lucide-react";
import { PostCard } from "@/components/PostCard";
import { PostComposerDialog } from "@/components/PostComposerDialog";
import { CommentsDialog } from "@/components/CommentsDialog";
import { ModalDialog } from "@/components/ModalDialog";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import type { AstroPost, AstroProfile, FeedType } from "@/types/astrospace";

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
  const router = useRouter();
  const [posts, setPosts] = useState<AstroPost[]>(initialPosts);
  const [composerOpen, setComposerOpen] = useState(false);
  const [activeCommentPost, setActiveCommentPost] = useState<AstroPost | null>(null);
  const [lightboxPost, setLightboxPost] = useState<AstroPost | null>(null);
  const [authPromptOpen, setAuthPromptOpen] = useState(false);

  const isAdmin = profile?.role === "admin";
  // Admins publish to Trending; members publish to Community
  const canCompose =
    feedType === "community" || (feedType === "trending" && isAdmin);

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

  const handlePostCreated = (created: AstroPost) => {
    if (created.feed_type !== feedType) {
      router.push(created.feed_type === "trending" ? "/trending" : "/community");
      router.refresh();
      return;
    }
    setPosts((prev) => [created, ...prev]);
  };

  return (
    <div className="space-y-4 px-3 pt-4">
      {/* Feed Cards */}
      {posts.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-[#09090b]/80 px-6 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 text-cyan-300">
            <Telescope className="h-6 w-6" />
          </div>
          <h2 className="font-display mt-3 text-base font-semibold text-white">
            No posts yet
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            {canCompose
              ? "Share the first post in this feed."
              : "Check back soon for verified posts."}
          </p>
          {canCompose && (
            <button
              type="button"
              onClick={handleComposeClick}
              className="mt-4 inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-white to-cyan-200 px-4 py-2.5 text-xs font-bold text-black"
            >
              <Sparkles className="h-4 w-4" />
              Create Post
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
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
        <div className="pointer-events-none fixed bottom-24 left-1/2 z-20 flex w-full max-w-[480px] -translate-x-1/2 justify-end px-4 transition-[bottom] duration-300 ease-out group-data-[dock-hidden=true]/shell:bottom-6">
          <button
            type="button"
            onClick={handleComposeClick}
            aria-label={
              isAdmin ? "Publish trending post" : "Upload new post"
            }
            className="pointer-events-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-white via-cyan-100 to-cyan-300 text-black shadow-[0_12px_36px_rgba(255,255,255,0.22)] ring-2 ring-white/25 transition hover:scale-105 active:scale-95"
          >
            {isAdmin ? (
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
        isAdmin={isAdmin}
        onCreated={handlePostCreated}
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
        title={lightboxPost?.title ?? lightboxPost?.target_object ?? "Deep Sky Frame"}
      >
        {lightboxPost?.media_url && (
          <div className="space-y-3">
            <img
              src={lightboxPost.media_url}
              alt={lightboxPost.title ?? "Cosmic capture"}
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
        subtitle="Sign in with Google to upload posts, react, and sync your profile."
      >
        <div className="space-y-4">
          <GoogleSignInButton
            isConfigured={isConfigured}
            nextPath={feedType === "trending" ? "/trending" : "/community"}
          />
        </div>
      </ModalDialog>
    </div>
  );
}
