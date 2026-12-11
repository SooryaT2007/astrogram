export function CosmicSkeleton() {
  return (
    <div className="mx-auto min-h-dvh w-full max-w-[480px] border-x border-white/[0.06] bg-[#04060d]/70 p-4">
      <div className="h-12 w-full animate-pulse rounded-2xl bg-white/5" />
      <div className="mt-4 h-36 w-full animate-pulse rounded-3xl bg-white/5" />
      <div className="mt-4 h-72 w-full animate-pulse rounded-3xl bg-white/5" />
      <div className="mt-4 h-72 w-full animate-pulse rounded-3xl bg-white/5" />
    </div>
  );
}
