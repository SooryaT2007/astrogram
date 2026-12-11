import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createR2PresignedUpload } from "@/lib/r2";
import { isR2Configured, isSupabaseConfigured } from "@/lib/env";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured yet. Add credentials in .env.local." },
      { status: 503 }
    );
  }

  if (!isR2Configured()) {
    return NextResponse.json(
      { error: "Cloudflare R2 is not configured yet. Add R2 credentials in .env.local." },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Auth client unavailable." }, { status: 500 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Please sign in with Google to upload media." }, { status: 401 });
  }

  let body: { contentType?: string; fileSize?: number };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  if (!body.contentType || typeof body.fileSize !== "number") {
    return NextResponse.json(
      { error: "contentType and fileSize are required." },
      { status: 400 }
    );
  }

  try {
    const signed = await createR2PresignedUpload({
      userId: user.id,
      contentType: body.contentType,
      fileSize: body.fileSize,
    });
    return NextResponse.json(signed);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to sign R2 upload.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
