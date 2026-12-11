import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { AstroProfile } from "@/types/astrospace";

export async function ensureProfileExists(
  supabase: SupabaseClient,
  user: User
): Promise<AstroProfile | null> {
  const { data: existing } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (existing) {
    return existing as AstroProfile;
  }

  const rawBase = (
    (user.user_metadata?.preferred_username as string | undefined) ??
    user.email?.split("@")[0] ??
    "stargazer"
  )
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "");

  const baseHandle = rawBase.length >= 3 ? rawBase.slice(0, 18) : "stargazer";
  const suffix = user.id.replace(/-/g, "").slice(0, 4);
  const username = `${baseHandle}_${suffix}`;

  const fullName =
    (user.user_metadata?.full_name as string | undefined) ??
    (user.user_metadata?.name as string | undefined) ??
    "Cosmic Explorer";

  const avatarUrl =
    (user.user_metadata?.avatar_url as string | undefined) ??
    (user.user_metadata?.picture as string | undefined) ??
    null;

  const { data: inserted, error } = await supabase
    .from("profiles")
    .insert({
      id: user.id,
      username,
      full_name: fullName,
      avatar_url: avatarUrl,
    })
    .select("*")
    .maybeSingle();

  if (!error && inserted) {
    return inserted as AstroProfile;
  }

  // Retry once with a random handle suffix in case of username collision
  const fallbackUsername = `${baseHandle}_${Math.random().toString(36).slice(2, 6)}`;
  const { data: retried } = await supabase
    .from("profiles")
    .insert({
      id: user.id,
      username: fallbackUsername,
      full_name: fullName,
      avatar_url: avatarUrl,
    })
    .select("*")
    .maybeSingle();

  return (retried as AstroProfile | null) ?? null;
}
