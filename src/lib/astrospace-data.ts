import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isR2Configured, isSupabaseConfigured } from "@/lib/env";
import { ensureProfileExists } from "@/lib/ensure-profile";
import {
  DEMO_COMMENTS,
  DEMO_COMMUNITY_POSTS,
  DEMO_TRENDING_POSTS,
} from "@/lib/demo-data";
import type {
  AstroComment,
  AstroPost,
  AstroProfile,
  FeedType,
} from "@/types/astrospace";

export interface ViewerContext {
  isConfigured: boolean;
  isR2Ready: boolean;
  userId: string | null;
  email: string | null;
  profile: AstroProfile | null;
}

export async function getViewerContext(): Promise<ViewerContext> {
  const configured = isSupabaseConfigured();
  const r2Ready = isR2Configured();

  if (!configured) {
    return {
      isConfigured: false,
      isR2Ready: r2Ready,
      userId: null,
      email: null,
      profile: null,
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      isConfigured: false,
      isR2Ready: r2Ready,
      userId: null,
      email: null,
      profile: null,
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      isConfigured: true,
      isR2Ready: r2Ready,
      userId: null,
      email: null,
      profile: null,
    };
  }

  const profile = await ensureProfileExists(supabase, user);

  const resolvedProfile: AstroProfile = profile ?? {
    id: user.id,
    username: user.email?.split("@")[0] ?? "explorer",
    full_name:
      (user.user_metadata?.full_name as string | undefined) ??
      (user.user_metadata?.name as string | undefined) ??
      "Cosmic Explorer",
    avatar_url:
      (user.user_metadata?.avatar_url as string | undefined) ??
      (user.user_metadata?.picture as string | undefined) ??
      null,
    bio: "",
    telescope: "",
    location: "",
    bortle_class: null,
    role: "member",
    preferred_units: "metric",
    high_res_media: true,
    sky_alerts: true,
  };

  return {
    isConfigured: true,
    isR2Ready: r2Ready,
    userId: user.id,
    email: user.email ?? null,
    profile: resolvedProfile,
  };
}

export async function getFeedPosts(options: {
  feedType: FeedType | "mine" | "saved";
  category?: string;
  viewerId?: string | null;
}): Promise<AstroPost[]> {
  if (!isSupabaseConfigured()) {
    const base =
      options.feedType === "trending"
        ? DEMO_TRENDING_POSTS
        : options.feedType === "saved"
          ? [...DEMO_TRENDING_POSTS, ...DEMO_COMMUNITY_POSTS].filter(
              (p) => p.viewer_has_bookmarked
            )
          : options.feedType === "mine"
            ? []
            : DEMO_COMMUNITY_POSTS;

    if (options.category && options.category !== "All") {
      return base.filter((post) => post.category === options.category);
    }
    return base;
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  let adminIds: string[] = [];
  if (options.feedType === "community" || options.feedType === "trending") {
    const { data: adminRows } = await supabase
      .from("profiles")
      .select("id")
      .eq("role", "admin");
    adminIds = (adminRows ?? []).map((row) => row.id);
  }

  let query = supabase
    .from("posts")
    .select("*")
    .order("is_pinned", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(40);

  if (options.feedType === "trending") {
    if (adminIds.length > 0) {
      query = query.or(
        `feed_type.eq.trending,author_id.in.(${adminIds.join(",")})`
      );
    } else {
      query = query.eq("feed_type", "trending");
    }
  } else if (options.feedType === "community") {
    query = query.eq("feed_type", "community");
    if (adminIds.length > 0) {
      query = query.not("author_id", "in", `(${adminIds.join(",")})`);
    }
  } else if (options.feedType === "mine" && options.viewerId) {
    query = query.eq("author_id", options.viewerId);
  } else if (options.feedType === "saved" && options.viewerId) {
    const { data: bookmarks } = await supabase
      .from("post_bookmarks")
      .select("post_id")
      .eq("user_id", options.viewerId);

    const postIds = (bookmarks ?? []).map((b) => b.post_id);
    if (postIds.length === 0) return [];
    query = query.in("id", postIds);
  }

  if (options.category && options.category !== "All") {
    query = query.eq("category", options.category);
  }

  const { data: rows, error } = await query;
  if (error || !rows) {
    return [];
  }

  const postIds = rows.map((row) => row.id);
  const authorIds = Array.from(new Set(rows.map((row) => row.author_id)));

  const { data: profiles } =
    authorIds.length > 0
      ? await supabase
          .from("profiles")
          .select("id, username, full_name, avatar_url, role, telescope")
          .in("id", authorIds)
      : { data: [] };

  const profileMap = new Map(
    (profiles ?? []).map((profile) => [profile.id, profile])
  );

  let likedSet = new Set<string>();
  let bookmarkedSet = new Set<string>();

  if (options.viewerId && postIds.length > 0) {
    const [{ data: likes }, { data: bookmarks }] = await Promise.all([
      supabase
        .from("post_likes")
        .select("post_id")
        .eq("user_id", options.viewerId)
        .in("post_id", postIds),
      supabase
        .from("post_bookmarks")
        .select("post_id")
        .eq("user_id", options.viewerId)
        .in("post_id", postIds),
    ]);

    likedSet = new Set((likes ?? []).map((l) => l.post_id));
    bookmarkedSet = new Set((bookmarks ?? []).map((b) => b.post_id));
  }

  const mappedPosts = rows.map((row) => {
    const authorRecord = profileMap.get(row.author_id);
    return {
      ...row,
      feed_type: authorRecord?.role === "admin" ? "trending" : row.feed_type,
      author: authorRecord ?? {
        id: row.author_id,
        username: "explorer",
        full_name: "Cosmic Explorer",
        avatar_url: null,
        role: "member",
        telescope: "",
      },
      viewer_has_liked: likedSet.has(row.id),
      viewer_has_bookmarked: bookmarkedSet.has(row.id),
    } as AstroPost;
  });

  if (options.feedType === "community") {
    return mappedPosts.filter((post) => post.author.role !== "admin");
  }
  return mappedPosts;
}

export async function getCommentsForPost(postId: string): Promise<AstroComment[]> {
  if (!isSupabaseConfigured()) {
    return DEMO_COMMENTS[postId] ?? [];
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("post_comments")
    .select("*")
    .eq("post_id", postId)
    .order("created_at", { ascending: true })
    .limit(100);

  if (error || !data) return [];

  const authorIds = Array.from(new Set(data.map((row) => row.author_id)));
  const { data: profiles } =
    authorIds.length > 0
      ? await supabase
          .from("profiles")
          .select("id, username, full_name, avatar_url, role")
          .in("id", authorIds)
      : { data: [] };

  const profileMap = new Map(
    (profiles ?? []).map((profile) => [profile.id, profile])
  );

  return data.map((row) => {
    const authorRecord = profileMap.get(row.author_id);
    return {
      ...row,
      author: authorRecord ?? {
        id: row.author_id,
        username: "explorer",
        full_name: "Cosmic Explorer",
        avatar_url: null,
        role: "member",
      },
    } as AstroComment;
  });
}
