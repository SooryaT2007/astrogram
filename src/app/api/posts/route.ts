import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getFeedPosts } from "@/lib/astrospace-data";
import { ensureProfileExists } from "@/lib/ensure-profile";
import { isSupabaseConfigured } from "@/lib/env";
import type { FeedType } from "@/types/astrospace";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const feed = (searchParams.get("feed") ?? "community") as FeedType | "mine" | "saved";
  const category = searchParams.get("category") ?? "All";

  const supabase = await createSupabaseServerClient();
  let viewerId: string | null = null;
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    viewerId = user?.id ?? null;
  }

  const posts = await getFeedPosts({
    feedType: feed,
    category,
    viewerId,
  });

  return NextResponse.json({ posts });
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Connect Supabase in .env.local to publish live posts." },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 500 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  let payload: {
    feedType?: FeedType;
    title?: string | null;
    caption?: string;
    category?: string;
    targetObject?: string | null;
    equipment?: string | null;
    bortleClass?: number | null;
    mediaUrl?: string | null;
    mediaKey?: string | null;
    mediaType?: "image" | "video" | null;
  };

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const caption = payload.caption?.trim() ?? "";
  if (!caption || caption.length > 2000) {
    return NextResponse.json(
      { error: "Caption must be between 1 and 2000 characters." },
      { status: 400 }
    );
  }

  const ensuredProfile = await ensureProfileExists(supabase, user);

  const requestedFeed: FeedType =
    payload.feedType === "trending" ? "trending" : "community";

  if (requestedFeed === "trending") {
    if (ensuredProfile?.role !== "admin") {
      return NextResponse.json(
        { error: "Only Astrospace admins can publish to the Trending tab." },
        { status: 403 }
      );
    }
  }

  const bortle =
    typeof payload.bortleClass === "number" &&
    payload.bortleClass >= 1 &&
    payload.bortleClass <= 9
      ? payload.bortleClass
      : null;

  const { data: created, error } = await supabase
    .from("posts")
    .insert({
      author_id: user.id,
      feed_type: requestedFeed,
      title: payload.title?.trim() || null,
      caption,
      category: payload.category?.trim() || "Deep Sky",
      target_object: payload.targetObject?.trim() || null,
      equipment: payload.equipment?.trim() || null,
      bortle_class: bortle,
      media_url: payload.mediaUrl || null,
      media_key: payload.mediaKey || null,
      media_type: payload.mediaType || null,
    })
    .select("*")
    .single();

  if (error || !created) {
    return NextResponse.json(
      { error: error?.message ?? "Could not create post." },
      { status: 400 }
    );
  }

  const authorRecord = ensuredProfile
    ? {
        id: ensuredProfile.id,
        username: ensuredProfile.username,
        full_name: ensuredProfile.full_name,
        avatar_url: ensuredProfile.avatar_url,
        role: ensuredProfile.role,
        telescope: ensuredProfile.telescope,
      }
    : {
        id: user.id,
        username: user.email?.split("@")[0] ?? "explorer",
        full_name:
          (user.user_metadata?.full_name as string | undefined) ??
          "Cosmic Explorer",
        avatar_url:
          (user.user_metadata?.avatar_url as string | undefined) ?? null,
        role: "member" as const,
        telescope: "",
      };

  return NextResponse.json(
    {
      post: {
        ...created,
        author: authorRecord,
        viewer_has_liked: false,
        viewer_has_bookmarked: false,
      },
    },
    { status: 201 }
  );
}
