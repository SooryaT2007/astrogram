"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flame, Orbit, User } from "lucide-react";
import type { AstroProfile } from "@/types/astrospace";

interface AstroShellProps {
  children: React.ReactNode;
  profile: AstroProfile | null;
  isConfigured: boolean;
  isR2Ready: boolean;
}

const NAV_ITEMS = [
  {
    href: "/community",
    label: "Community",
    icon: Orbit,
    featured: false,
    match: (path: string) => path.startsWith("/community"),
  },
  {
    href: "/trending",
    label: "Trending",
    icon: Flame,
    featured: true,
    match: (path: string) => path.startsWith("/trending"),
  },
  {
    href: "/profile",
    label: "My Profile",
    icon: User,
    featured: false,
    match: (path: string) => path.startsWith("/profile"),
  },
];

export function AstroShell({
  children,
  profile,
}: AstroShellProps) {
  const pathname = usePathname();
  const [isDockVisible, setIsDockVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    lastScrollY.current = window.scrollY;

    const handleScroll = () => {
      const currentY = Math.max(0, window.scrollY);
      const delta = currentY - lastScrollY.current;

      if (currentY <= 24) {
        setIsDockVisible(true);
      } else if (delta > 8) {
        setIsDockVisible(false);
      } else if (delta < -6) {
        setIsDockVisible(true);
      }

      lastScrollY.current = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div
      data-dock-hidden={!isDockVisible}
      className="group/shell mx-auto flex min-h-dvh w-full max-w-[480px] flex-col border-x border-white/[0.08] bg-black/45 shadow-[0_0_90px_rgba(0,0,0,0.85)]"
    >
      {/* Top Cosmic Glass Header */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-black/75 px-4 py-3 backdrop-blur-xl">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="group flex items-center gap-2.5">
            <div className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-black shadow-[0_0_24px_rgba(255,255,255,0.08)]">
              <img
                src="/logo.png"
                alt="Astrospace logo"
                className="h-7 w-7 object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div>
              <span className="font-display block text-base font-bold tracking-tight text-white">
                ASTROSPACE
              </span>
              <span className="font-mono-tech block text-[10px] tracking-[0.18em] text-zinc-400 uppercase">
                Deep Sky Network
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            {profile ? (
              <Link
                href="/profile"
                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1 pl-1 pr-2.5 text-xs font-medium text-slate-200 transition hover:bg-white/10"
              >
                {profile.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.full_name ?? "Profile"}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 text-[11px] font-bold text-white">
                    {(profile.full_name ?? "A").slice(0, 1).toUpperCase()}
                  </div>
                )}
                <span className="max-w-[84px] truncate">
                  {profile.username ? `@${profile.username}` : "Explorer"}
                </span>
              </Link>
            ) : (
              <Link
                href="/profile"
                className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-black shadow-[0_0_20px_rgba(255,255,255,0.18)] transition hover:bg-zinc-200 active:scale-95"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Mobile Scroll Viewport */}
      <main className="flex-1 pb-28">{children}</main>

      {/* Sticky Bottom 3-Tab Navigation Dock (hides on scroll down, returns on scroll up) */}
      <nav
        aria-label="Primary navigation"
        className={`pb-safe fixed bottom-0 left-1/2 z-30 w-full max-w-[480px] -translate-x-1/2 border-t border-white/[0.1] bg-black/88 px-3 pt-2 backdrop-blur-2xl transition-all duration-300 ease-out ${
          isDockVisible
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-full opacity-0"
        }`}
      >
        <div className="grid grid-cols-3 items-center gap-2">
          {NAV_ITEMS.map((item) => {
            const active = item.match(pathname);
            const Icon = item.icon;
            if (item.featured) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative -mt-1 flex min-h-13 flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-1.5 text-[11px] font-bold tracking-wide transition-all active:scale-95 ${
                    active
                      ? "border-cyan-300/80 bg-gradient-to-b from-white/25 via-cyan-400/20 to-cyan-500/15 text-white shadow-[0_0_28px_rgba(34,211,238,0.32)]"
                      : "border-cyan-400/35 bg-gradient-to-b from-white/[0.12] to-cyan-400/[0.08] text-cyan-100 shadow-[0_0_20px_rgba(34,211,238,0.14)] hover:border-cyan-300/60 hover:text-white"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute top-0 h-0.5 w-10 rounded-full transition-opacity ${
                      active
                        ? "bg-gradient-to-r from-white via-cyan-300 to-white opacity-100"
                        : "bg-cyan-400/70 opacity-80"
                    }`}
                  />
                  <Icon
                    className={`h-5 w-5 transition-transform ${
                      active ? "scale-110 text-cyan-300" : "text-cyan-300"
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex min-h-12 flex-col items-center justify-center gap-1 rounded-2xl px-2 py-1.5 text-[11px] font-medium transition-all active:scale-95 ${
                  active
                    ? "bg-white/[0.08] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                    : "text-zinc-500 hover:bg-white/[0.04] hover:text-zinc-200"
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 h-0.5 w-8 rounded-full bg-gradient-to-r from-white to-cyan-300"
                  />
                )}
                <Icon
                  className={`h-5 w-5 transition-transform ${
                    active ? "scale-105 text-white" : "text-zinc-500"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
