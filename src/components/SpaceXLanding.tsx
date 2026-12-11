"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Flame,
  Orbit,
  Pause,
  Play,
  ShieldCheck,
  Telescope,
  User,
} from "lucide-react";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import type { AstroProfile } from "@/types/astrospace";

interface SpaceXLandingProps {
  profile: AstroProfile | null;
  isConfigured: boolean;
}

export function SpaceXLanding({ profile, isConfigured }: SpaceXLandingProps) {
  const [motionPaused, setMotionPaused] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const ascentMedia = motionPaused
    ? "/landing/orbital-ascent.jpg"
    : "/landing/orbital-ascent.gif";
  const boosterMedia = motionPaused
    ? "/landing/cluster-ignition.jpg"
    : "/landing/cluster-ignition.gif";

  return (
    <div className="min-h-dvh w-full bg-black text-white selection:bg-white selection:text-black">
      {/* SpaceX-Style Sticky Top Navigation */}
      <header
        className={`fixed top-0 right-0 left-0 z-40 transition-colors duration-300 ${
          scrolled
            ? "border-b border-white/15 bg-black/90 backdrop-blur-xl"
            : "bg-gradient-to-b from-black/80 to-transparent"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link
            href="/"
            className="font-display flex items-center gap-3 text-sm font-bold tracking-[0.28em] text-white uppercase sm:text-base"
          >
            <span className="flex h-8 w-8 items-center justify-center overflow-hidden border border-white/25 bg-black">
              <img
                src="/logo.png"
                alt="Astrospace logo"
                className="h-6 w-6 object-contain"
              />
            </span>
            ASTROSPACE
          </Link>

          {/* Desktop Center Nav */}
          <nav
            aria-label="Landing navigation"
            className="hidden items-center gap-8 text-[11px] font-semibold tracking-[0.22em] text-zinc-300 uppercase md:flex"
          >
            <Link
              href="/trending"
              className="transition-colors hover:text-white"
            >
              Trending
            </Link>
            <Link
              href="/community"
              className="transition-colors hover:text-white"
            >
              Community
            </Link>
            <Link
              href="/profile"
              className="transition-colors hover:text-white"
            >
              My Profile
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMotionPaused((prev) => !prev)}
              aria-label={
                motionPaused
                  ? "Play background animations"
                  : "Pause background animations"
              }
              className="flex h-9 items-center gap-1.5 border border-white/25 bg-black/60 px-3 text-[10px] font-semibold tracking-[0.16em] text-zinc-200 uppercase backdrop-blur-md transition-colors hover:border-white hover:text-white"
            >
              {motionPaused ? (
                <>
                  <Play className="h-3 w-3" />
                  <span className="hidden sm:inline">Play</span>
                </>
              ) : (
                <>
                  <Pause className="h-3 w-3" />
                  <span className="hidden sm:inline">Pause</span>
                </>
              )}
            </button>

            <Link
              href={profile ? "/trending" : "/profile"}
              className="border border-white bg-white px-4 py-2 text-[11px] font-bold tracking-[0.18em] text-black uppercase transition-colors hover:bg-transparent hover:text-white"
            >
              {profile ? "Open Feed" : "Sign In"}
            </Link>
          </div>
        </div>
      </header>

      {/* SECTION 1: Full-Bleed Orbital Ascent Hero */}
      <section className="relative flex min-h-dvh w-full flex-col justify-end overflow-hidden border-b border-white/15 bg-black">
        <img
          src={ascentMedia}
          alt="Orbital launch vehicle ascending above Earth's glowing horizon"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/65"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/85 via-black/35 to-transparent"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pt-28 pb-14 sm:px-8 sm:pb-20">
          <div className="max-w-2xl">
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <span className="font-mono-tech inline-flex items-center gap-2 border border-white/25 bg-black/65 px-3 py-1 text-[10px] tracking-[0.22em] text-cyan-300 uppercase backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
                Mission Status // Active Orbit
              </span>
              <span className="font-mono-tech text-[10px] tracking-[0.2em] text-zinc-400 uppercase">
                T+00:08:42 · LEO
              </span>
            </div>

            <h1 className="font-display text-4xl leading-[0.98] font-bold tracking-[-0.02em] text-white uppercase sm:text-6xl lg:text-7xl">
              Making The Cosmos
              <span className="mt-1 block text-zinc-300">Shareable.</span>
            </h1>

            <p className="mt-5 max-w-lg text-sm leading-relaxed text-zinc-300 sm:text-base">
              Astrospace is the ultra-modern, mobile-first social network for
              astrophotographers and skywatchers. Stream RAW deep-sky captures,
              follow Mission Control dispatches, and log your optics telemetry.
            </p>

            {/* SpaceX Sharp Rectangular CTA Row */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/trending"
                className="group inline-flex min-h-12 items-center justify-center gap-3 border border-white bg-white px-7 py-3.5 text-xs font-bold tracking-[0.2em] text-black uppercase transition-colors duration-200 hover:bg-transparent hover:text-white"
              >
                <span>Explore Trending</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                href="/community"
                className="group inline-flex min-h-12 items-center justify-center gap-3 border border-white/45 bg-black/55 px-7 py-3.5 text-xs font-bold tracking-[0.2em] text-white uppercase backdrop-blur-md transition-colors duration-200 hover:border-white hover:bg-white hover:text-black"
              >
                <span>Community Feed</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Direct Google Sign-In Bar for Initial Users */}
            {!profile && (
              <div className="mt-5 max-w-sm">
                <GoogleSignInButton
                  isConfigured={isConfigured}
                  nextPath="/trending"
                  label="Continue with Google"
                  className="!rounded-none !border !border-white/25 !bg-black/75 !text-white !shadow-none backdrop-blur-md hover:!bg-white hover:!text-black"
                />
              </div>
            )}
          </div>

          <div className="mt-10 flex items-center justify-between border-t border-white/15 pt-5 text-[10px] tracking-[0.22em] text-zinc-400 uppercase">
            <span className="font-mono-tech">
              Mobile-First · Dark Sky Optimized
            </span>
            <a
              href="#mission-specs"
              className="inline-flex items-center gap-1.5 text-zinc-300 transition-colors hover:text-white"
            >
              <span>Scroll</span>
              <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 2: SpaceX-Style Telemetry Strip */}
      <section
        id="mission-specs"
        className="border-b border-white/15 bg-black"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-white/15 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="spacex-reveal px-6 py-8 sm:px-8 sm:py-10">
            <p className="font-mono-tech text-[10px] tracking-[0.22em] text-zinc-500 uppercase">
              01 // Core Modules
            </p>
            <p className="font-display mt-2 text-4xl font-bold tracking-tight text-white sm:text-5xl">
              03 TABS
            </p>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              Community captures, Admin Trending dispatches, and your personal
              Observatory Profile.
            </p>
          </div>

          <div className="spacex-reveal px-6 py-8 sm:px-8 sm:py-10">
            <p className="font-mono-tech text-[10px] tracking-[0.22em] text-zinc-500 uppercase">
              02 // Object Storage
            </p>
            <p className="font-display mt-2 text-4xl font-bold tracking-tight text-white sm:text-5xl">
              R2 EDGE
            </p>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              Direct-to-Cloudflare R2 presigned uploads up to 25 MB imagery and
              80 MB 4K video.
            </p>
          </div>

          <div className="spacex-reveal px-6 py-8 sm:px-8 sm:py-10">
            <p className="font-mono-tech text-[10px] tracking-[0.22em] text-zinc-500 uppercase">
              03 // Sky Telemetry
            </p>
            <p className="font-display mt-2 text-4xl font-bold tracking-tight text-white sm:text-5xl">
              B1 – B9
            </p>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              Log Bortle scale, Messier/NGC targets, and telescope rigs alongside
              every frame.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 3: Rocket Cluster Propulsion Showcase (Image 2 GIF) */}
      <section className="relative overflow-hidden border-b border-white/15 bg-black py-14 sm:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-14">
          {/* Animated Cluster Rocket Visual */}
          <div className="spacex-reveal relative lg:col-span-6">
            <div className="relative overflow-hidden border border-white/20 bg-zinc-950">
              <img
                src={boosterMedia}
                alt="Multi-engine rocket booster cluster on launch tower"
                className="aspect-[4/5] w-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/35"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
                <div>
                  <span className="font-mono-tech block text-[10px] tracking-[0.22em] text-cyan-300 uppercase">
                    Propulsion Stack // R-7 &amp; Heavy Lift
                  </span>
                  <p className="font-display mt-1 text-lg font-bold tracking-tight text-white uppercase">
                    Engineered for High-Throughput Media
                  </p>
                </div>
                <span className="font-mono-tech hidden border border-white/25 bg-black/75 px-2.5 py-1 text-[10px] text-zinc-200 sm:inline-block">
                  STAGE 01
                </span>
              </div>
            </div>
          </div>

          {/* SpaceX Engineering Spec Cards */}
          <div className="spacex-reveal space-y-6 lg:col-span-6">
            <div>
              <span className="font-mono-tech text-[11px] tracking-[0.24em] text-cyan-300 uppercase">
                Platform Architecture
              </span>
              <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-white uppercase sm:text-4xl">
                Built Like Flight Hardware.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                Every interaction in Astrospace is crafted for speed under dark
                skies — thumb-first mobile navigation, OLED pure black contrast,
                and instant cloud media delivery.
              </p>
            </div>

            <div className="divide-y divide-white/15 border-y border-white/15">
              <Link
                href="/community"
                className="group flex items-start justify-between gap-4 py-5 transition-colors hover:bg-white/[0.03]"
              >
                <div className="flex gap-4">
                  <Orbit className="mt-0.5 h-5 w-5 shrink-0 text-white" />
                  <div>
                    <h3 className="font-display text-sm font-bold tracking-[0.14em] text-white uppercase">
                      Community Feed
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                      Share stacked nebulae, lunar mosaics, and widefield Milky
                      Way shots with fellow observers.
                    </p>
                  </div>
                </div>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-zinc-500 transition-transform group-hover:translate-x-1 group-hover:text-white" />
              </Link>

              <Link
                href="/trending"
                className="group flex items-start justify-between gap-4 py-5 transition-colors hover:bg-white/[0.03]"
              >
                <div className="flex gap-4">
                  <Flame className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-sm font-bold tracking-[0.14em] text-white uppercase">
                        Trending Dispatches
                      </h3>
                      <span className="inline-flex items-center gap-1 border border-cyan-400/30 bg-cyan-400/10 px-2 py-0.5 text-[9px] font-semibold tracking-wider text-cyan-300 uppercase">
                        <ShieldCheck className="h-2.5 w-2.5" />
                        Admin
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                      Official Mission Control alerts for solar storms, rocket
                      launches, and JWST imagery.
                    </p>
                  </div>
                </div>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-zinc-500 transition-transform group-hover:translate-x-1 group-hover:text-white" />
              </Link>

              <Link
                href="/profile"
                className="group flex items-start justify-between gap-4 py-5 transition-colors hover:bg-white/[0.03]"
              >
                <div className="flex gap-4">
                  <User className="mt-0.5 h-5 w-5 shrink-0 text-white" />
                  <div>
                    <h3 className="font-display text-sm font-bold tracking-[0.14em] text-white uppercase">
                      My Profile &amp; Rig Telemetry
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                      Authenticate with Google, configure your home Bortle zone
                      and telescope gear, and bookmark targets.
                    </p>
                  </div>
                </div>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-zinc-500 transition-transform group-hover:translate-x-1 group-hover:text-white" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: Gargantua Event Horizon Launch Callout */}
      <section className="relative overflow-hidden border-b border-white/15 bg-black py-20 sm:py-28">
        {!motionPaused && (
          <img
            src="/background.gif"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-50"
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/65 to-black"
        />

        <div className="spacex-reveal relative z-10 mx-auto max-w-3xl px-5 text-center sm:px-8">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center border border-white/30 bg-black/70 backdrop-blur-md">
            <Telescope className="h-5 w-5 text-white" />
          </div>
          <p className="font-mono-tech text-[11px] tracking-[0.26em] text-cyan-300 uppercase">
            Cleared For Launch
          </p>
          <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-white uppercase sm:text-5xl">
            Step Into The Deep Sky.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-zinc-300">
            Browse tonight&apos;s community captures right now, or sign in with
            Google to claim your astronomer handle and upload your first frame.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/trending"
              className="inline-flex min-h-12 items-center justify-center gap-2 border border-white bg-white px-8 py-3.5 text-xs font-bold tracking-[0.2em] text-black uppercase transition-colors hover:bg-transparent hover:text-white"
            >
              Explore Trending
            </Link>
            <Link
              href="/community"
              className="inline-flex min-h-12 items-center justify-center gap-2 border border-white/40 bg-black/70 px-8 py-3.5 text-xs font-bold tracking-[0.2em] text-white uppercase backdrop-blur-md transition-colors hover:border-white hover:bg-white hover:text-black"
            >
              Community Feed
            </Link>
          </div>
        </div>
      </section>

      {/* Minimal SpaceX Footer */}
      <footer className="bg-black px-5 py-8 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-[10px] tracking-[0.2em] text-zinc-500 uppercase sm:flex-row">
          <span className="font-mono-tech">
            ASTROSPACE © 2026 // DEEP SKY SOCIAL PLATFORM
          </span>
          <div className="flex items-center gap-6 text-zinc-400">
            <Link href="/community" className="hover:text-white">
              Community
            </Link>
            <Link href="/trending" className="hover:text-white">
              Trending
            </Link>
            <Link href="/profile" className="hover:text-white">
              Profile
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
