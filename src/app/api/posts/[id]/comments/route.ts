import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCommentsForPost } from "@/lib/astrospace-data";
import { ensureProfileExists } from "@/lib/ensure-profile";
import { isSupabaseConfigured } from "@/lib/env";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const comments = await getCommentsForPost(id);
  return NextResponse.json({ comments });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Connect Supabase in .env.local to save live comments." },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 500 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Sign in to comment." }, { status: 401 });
  }

  let body: { text?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const text = body.text?.trim() ?? "";
  if (!text || text.length > 800) {
    return NextResponse.json(
      { error: "Comment must be between 1 and 800 characters." },
      { status: 400 }
    );
  }

  const ensuredProfile = await ensureProfileExists(supabase, user);

  const { data, error } = await supabase
    .from("post_comments")
    .insert({
      post_id: id,
      author_id: user.id,
      body: text,
    })
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to post comment." },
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
      };

  return NextResponse.json(
    {
      comment: {
        ...data,
        author: authorRecord,
      },
    },
    { status: 201 }
  );
}
