"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  CheckCircle2,
  Compass,
  Database,
  HardDrive,
  Loader2,
  LogOut,
  Save,
  Settings2,
  ShieldCheck,
  Sparkles,
  Telescope,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import { PostCard } from "@/components/PostCard";
import type { AstroPost, AstroProfile } from "@/types/astrospace";

interface ProfileViewProps {
  profile: AstroProfile | null;
  email: string | null;
  isConfigured: boolean;
  isR2Ready: boolean;
  myPosts: AstroPost[];
  savedPosts: AstroPost[];
  authError?: string | null;
}

type ProfileSection = "settings" | "posts" | "saved";

export function ProfileView({
  profile: initialProfile,
  email,
  isConfigured,
  isR2Ready,
  myPosts: initialMyPosts,
  savedPosts: initialSavedPosts,
  authError,
}: ProfileViewProps) {
  const router = useRouter();
  const [profile, setProfile] = useState<AstroProfile | null>(initialProfile);
  const [section, setSection] = useState<ProfileSection>("settings");
  const [myPosts, setMyPosts] = useState<AstroPost[]>(initialMyPosts);
  const [savedPosts, setSavedPosts] = useState<AstroPost[]>(initialSavedPosts);

  const [fullName, setFullName] = useState(initialProfile?.full_name ?? "");
  const [username, setUsername] = useState(initialProfile?.username ?? "");
  const [bio, setBio] = useState(initialProfile?.bio ?? "");
  const [telescope, setTelescope] = useState(initialProfile?.telescope ?? "");
  const [location, setLocation] = useState(initialProfile?.location ?? "");
  const [bortleClass, setBortleClass] = useState<string>(
    initialProfile?.bortle_class ? String(initialProfile.bortle_class) : ""
  );
  const [preferredUnits, setPreferredUnits] = useState<"metric" | "imperial">(
    initialProfile?.preferred_units ?? "metric"
  );
  const [highResMedia, setHighResMedia] = useState(
    initialProfile?.high_res_media ?? true
  );
  const [skyAlerts, setSkyAlerts] = useState(
    initialProfile?.sky_alerts ?? true
  );

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const totalLikes = myPosts.reduce((sum, p) => sum + p.likes_count, 0);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMessage(null);
    setSaveError(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          username,
          bio,
          telescope,
          location,
          bortle_class: bortleClass ? Number(bortleClass) : null,
          preferred_units: preferredUnits,
          high_res_media: highResMedia,
          sky_alerts: skyAlerts,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to update settings.");
      }
      setProfile(data.profile);
      setSaveMessage("Observatory settings synced to Supabase.");
      router.refresh();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Could not save settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    setLoggingOut(true);
    await supabase.auth.signOut();
    setProfile(null);
    router.refresh();
    setLoggingOut(false);
  };

  const handleDeletePost = async (postId: string) => {
    setMyPosts((prev) => prev.filter((p) => p.id !== postId));
    setSavedPosts((prev) => prev.filter((p) => p.id !== postId));
    if (isConfigured) {
      await fetch(`/api/posts/${postId}`, { method: "DELETE" });
    }
  };

  // Logged-out or Credential Setup View
  if (!profile) {
    return (
      <div className="space-y-4 px-3 pt-4">
        <section className="relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-b from-[#111936]/90 via-[#0b1024]/95 to-[#060914] p-6 text-center shadow-[0_20px_60px_rgba(34,211,238,0.12)]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-tr from-cyan-400 via-violet-500 to-fuchsia-500 p-[1.5px] shadow-[0_0_32px_rgba(139,92,246,0.4)]">
            <div className="flex h-full w-full items-center justify-center rounded-[22px] bg-[#080d1d]">
              <Sparkles className="h-7 w-7 text-cyan-300" />
            </div>
          </div>

          <h1 className="font-display mt-4 text-2xl font-bold tracking-tight text-white">
            Your Cosmic Passport
          </h1>
          <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed text-slate-300">
            Sign in with Google to upload astrophotography to Cloudflare R2, customize your telescope rig, and sync saved sky targets.
          </p>

          {authError && (
            <p className="mt-4 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              Google authentication could not complete ({authError}). Verify your Google OAuth redirect URL in Supabase.
            </p>
          )}

          <div className="mt-6">
            <GoogleSignInButton
              isConfigured={isConfigured}
              nextPath="/profile"
              label="Continue with Google"
            />
          </div>
        </section>

        {/* Live Environment Readiness Status */}
        <section className="rounded-3xl border border-white/10 bg-[#0b1123]/80 p-4">
          <h2 className="font-display text-sm font-semibold text-white">
            Backend Connection Status
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Add your credentials in <code className="text-cyan-300">.env.local</code> and run{" "}
            <code className="text-cyan-300">supabase/schema.sql</code> to switch from Preview Mode to live production.
          </p>

          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between rounded-2xl border border-white/[0.07] bg-white/[0.03] px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <Database className="h-4 w-4 text-emerald-300" />
                <div>
                  <p className="text-xs font-medium text-white">
                    Supabase DB &amp; Google Auth
                  </p>
                  <p className="text-[11px] text-slate-400">
                    NEXT_PUBLIC_SUPABASE_URL &amp; ANON_KEY
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                  isConfigured
                    ? "bg-emerald-400/15 text-emerald-300"
                    : "bg-amber-400/15 text-amber-200"
                }`}
              >
                {isConfigured ? "Connected" : "Pending"}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-white/[0.07] bg-white/[0.03] px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <HardDrive className="h-4 w-4 text-cyan-300" />
                <div>
                  <p className="text-xs font-medium text-white">
                    Cloudflare R2 Storage
                  </p>
                  <p className="text-[11px] text-slate-400">
                    R2_ACCOUNT_ID, KEYS, BUCKET &amp; PUBLIC_URL
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                  isR2Ready
                    ? "bg-emerald-400/15 text-emerald-300"
                    : "bg-amber-400/15 text-amber-200"
                }`}
              >
                {isR2Ready ? "Connected" : "Pending"}
              </span>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-4 px-3 pt-4">
      {/* Profile Hero Header */}
      <section className="relative overflow-hidden rounded-3xl border border-white/12 bg-gradient-to-br from-[#111936]/95 via-[#0c1126]/95 to-[#080c1a] p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="h-16 w-16 shrink-0 rounded-full bg-gradient-to-tr from-cyan-400 via-violet-500 to-fuchsia-500 p-[2px]">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.full_name ?? "Avatar"}
                  className="h-full w-full rounded-full bg-[#070b18] object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center rounded-full bg-[#0a1024] text-lg font-bold text-cyan-200">
                  {(profile.full_name ?? "A").slice(0, 1).toUpperCase()}
                </div>
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h1 className="font-display truncate text-lg font-bold text-white">
                  {profile.full_name ?? "Cosmic Explorer"}
                </h1>
                {profile.role === "admin" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-cyan-400/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                    <ShieldCheck className="h-3 w-3" />
                    Admin
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                @{profile.username ?? "explorer"} {email ? `· ${email}` : ""}
              </p>
              {profile.telescope && (
                <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-cyan-200/90">
                  <Telescope className="h-3.5 w-3.5" />
                  <span className="truncate">{profile.telescope}</span>
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex h-10 shrink-0 items-center gap-1.5 rounded-2xl border border-white/10 bg-white/5 px-3 text-xs font-medium text-slate-200 transition hover:border-rose-400/35 hover:bg-rose-500/15 hover:text-rose-200 active:scale-95"
          >
            {loggingOut ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <LogOut className="h-3.5 w-3.5" />
            )}
            <span>Log out</span>
          </button>
        </div>

        {/* Quick Telemetry Stats */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-center">
            <p className="font-display text-base font-bold text-white">
              {myPosts.length}
            </p>
            <p className="text-[10px] text-slate-400">Captures</p>
          </div>
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-center">
            <p className="font-display text-base font-bold text-white">
              {totalLikes}
            </p>
            <p className="text-[10px] text-slate-400">Starbursts</p>
          </div>
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-center">
            <p className="font-display text-base font-bold text-white">
              {profile.bortle_class ? `B${profile.bortle_class}` : "—"}
            </p>
            <p className="text-[10px] text-slate-400">Sky Zone</p>
          </div>
        </div>
      </section>

      {/* Profile Sub-Navigation */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-white/10 bg-[#0b1123]/80 p-1">
        <button
          type="button"
          onClick={() => setSection("settings")}
          className={`flex min-h-10 items-center justify-center gap-1.5 rounded-xl text-xs font-medium transition ${
            section === "settings"
              ? "bg-white text-slate-950"
              : "text-slate-300 hover:text-white"
          }`}
        >
          <Settings2 className="h-3.5 w-3.5" />
          <span>Settings</span>
        </button>
        <button
          type="button"
          onClick={() => setSection("posts")}
          className={`flex min-h-10 items-center justify-center gap-1.5 rounded-xl text-xs font-medium transition ${
            section === "posts"
              ? "bg-white text-slate-950"
              : "text-slate-300 hover:text-white"
          }`}
        >
          <Compass className="h-3.5 w-3.5" />
          <span>My Posts</span>
        </button>
        <button
          type="button"
          onClick={() => setSection("saved")}
          className={`flex min-h-10 items-center justify-center gap-1.5 rounded-xl text-xs font-medium transition ${
            section === "saved"
              ? "bg-white text-slate-950"
              : "text-slate-300 hover:text-white"
          }`}
        >
          <Bookmark className="h-3.5 w-3.5" />
          <span>Saved</span>
        </button>
      </div>

      {/* Section Body */}
      {section === "settings" && (
        <form
          onSubmit={handleSaveSettings}
          className="space-y-4 rounded-3xl border border-white/10 bg-[#0b1123]/80 p-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="profile-name"
                className="mb-1 block text-[11px] font-medium text-slate-400"
              >
                Display Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                maxLength={60}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white focus:border-cyan-400/60 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="profile-handle"
                className="mb-1 block text-[11px] font-medium text-slate-400"
              >
                Handle (@username)
              </label>
              <input
                id="profile-handle"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                maxLength={28}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white focus:border-cyan-400/60 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-bio"
              className="mb-1 block text-[11px] font-medium text-slate-400"
            >
              Astronomer Bio
            </label>
            <textarea
              id="profile-bio"
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Chasing faint emission nebulae and dark skies..."
              maxLength={240}
              className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="profile-telescope"
              className="mb-1 block text-[11px] font-medium text-slate-400"
            >
              Primary Telescope / Camera Rig
            </label>
            <input
              id="profile-telescope"
              type="text"
              value={telescope}
              onChange={(e) => setTelescope(e.target.value)}
              placeholder="e.g. Seestar S50 · RedCat 51 · Sony A7IV"
              maxLength={100}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="profile-location"
                className="mb-1 block text-[11px] font-medium text-slate-400"
              >
                Observatory Site
              </label>
              <input
                id="profile-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Joshua Tree, CA"
                maxLength={80}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="profile-bortle"
                className="mb-1 block text-[11px] font-medium text-slate-400"
              >
                Home Bortle Class
              </label>
              <select
                id="profile-bortle"
                value={bortleClass}
                onChange={(e) => setBortleClass(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0d1429] px-3 py-2 text-xs text-white focus:border-cyan-400/60 focus:outline-none"
              >
                <option value="">Select</option>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((b) => (
                  <option key={b} value={b}>
                    Bortle {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Preferences Toggles */}
          <div className="space-y-2.5 border-t border-white/10 pt-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-white">
                  Telemetry Units
                </p>
                <p className="text-[11px] text-slate-400">
                  Focal length, temperature &amp; altitude scale
                </p>
              </div>
              <div className="flex rounded-xl border border-white/10 bg-white/5 p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setPreferredUnits("metric")}
                  className={`rounded-lg px-2.5 py-1 font-medium ${
                    preferredUnits === "metric"
                      ? "bg-cyan-400 text-slate-950"
                      : "text-slate-300"
                  }`}
                >
                  Metric
                </button>
                <button
                  type="button"
                  onClick={() => setPreferredUnits("imperial")}
                  className={`rounded-lg px-2.5 py-1 font-medium ${
                    preferredUnits === "imperial"
                      ? "bg-cyan-400 text-slate-950"
                      : "text-slate-300"
                  }`}
                >
                  Imperial
                </button>
              </div>
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5">
              <div>
                <p className="text-xs font-medium text-white">
                  High-Res R2 Media Playback
                </p>
                <p className="text-[11px] text-slate-400">
                  Stream uncompressed deep-sky frames
                </p>
              </div>
              <input
                type="checkbox"
                checked={highResMedia}
                onChange={(e) => setHighResMedia(e.target.checked)}
                className="h-4 w-4 accent-cyan-400"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5">
              <div>
                <p className="text-xs font-medium text-white">
                  Aurora &amp; Transit Alerts
                </p>
                <p className="text-[11px] text-slate-400">
                  Highlight Kp ≥ 6 geomagnetic &amp; ISS passes
                </p>
              </div>
              <input
                type="checkbox"
                checked={skyAlerts}
                onChange={(e) => setSkyAlerts(e.target.checked)}
                className="h-4 w-4 accent-cyan-400"
              />
            </label>
          </div>

          {saveMessage && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-3 py-2 text-xs text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{saveMessage}</span>
            </div>
          )}

          {saveError && (
            <p className="rounded-xl border border-rose-400/25 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              {saveError}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>{saving ? "Saving..." : "Save Observatory Settings"}</span>
          </button>
        </form>
      )}

      {section === "posts" && (
        <div className="space-y-4">
          {myPosts.length === 0 ? (
            <div className="rounded-3xl border border-white/10 bg-[#0b1123]/70 px-6 py-10 text-center text-xs text-slate-400">
              You haven&apos;t uploaded any cosmic captures yet. Head to the Community tab to share your first shot!
            </div>
          ) : (
            myPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                viewerId={profile.id}
                viewerIsAdmin={profile.role === "admin"}
                onLike={() => {}}
                onBookmark={() => {}}
                onOpenComments={() => {}}
                onOpenMedia={() => {}}
                onDelete={handleDeletePost}
              />
            ))
          )}
        </div>
      )}

      {section === "saved" && (
        <div className="space-y-4">
          {savedPosts.length === 0 ? (
            <div className="rounded-3xl border border-white/10 bg-[#0b1123]/70 px-6 py-10 text-center text-xs text-slate-400">
              Bookmark captures from Community or Trending to save them to your star chart.
            </div>
          ) : (
            savedPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                viewerId={profile.id}
                viewerIsAdmin={profile.role === "admin"}
                onLike={() => {}}
                onBookmark={() => {}}
                onOpenComments={() => {}}
                onOpenMedia={() => {}}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}
