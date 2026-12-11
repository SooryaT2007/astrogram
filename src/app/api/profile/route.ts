import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ensureProfileExists } from "@/lib/ensure-profile";
import { isSupabaseConfigured } from "@/lib/env";

export async function PATCH(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Connect Supabase in .env.local to save profile settings." },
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
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: {
    full_name?: string;
    username?: string;
    bio?: string;
    telescope?: string;
    location?: string;
    bortle_class?: number | null;
    preferred_units?: "metric" | "imperial";
    high_res_media?: boolean;
    sky_alerts?: boolean;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const cleanUsername = body.username
    ?.trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "");

  if (cleanUsername !== undefined && cleanUsername.length < 3) {
    return NextResponse.json(
      { error: "Handle must be at least 3 alphanumeric or underscore characters." },
      { status: 400 }
    );
  }

  const bortle =
    typeof body.bortle_class === "number" &&
    body.bortle_class >= 1 &&
    body.bortle_class <= 9
      ? body.bortle_class
      : null;

  await ensureProfileExists(supabase, user);

  const updates = {
    full_name: body.full_name?.trim().slice(0, 60) ?? undefined,
    username: cleanUsername ?? undefined,
    bio: body.bio?.trim().slice(0, 240) ?? "",
    telescope: body.telescope?.trim().slice(0, 100) ?? "",
    location: body.location?.trim().slice(0, 80) ?? "",
    bortle_class: bortle,
    preferred_units: body.preferred_units === "imperial" ? "imperial" : "metric",
    high_res_media: Boolean(body.high_res_media),
    sky_alerts: Boolean(body.sky_alerts),
  };

  const { data, error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", user.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ profile: data });
}
