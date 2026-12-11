import { Suspense } from "react";
import { redirect } from "next/navigation";
import { SpaceXLanding } from "@/components/SpaceXLanding";
import { getViewerContext } from "@/lib/astrospace-data";

async function LandingContent() {
  const viewer = await getViewerContext();
  if (viewer.userId) {
    redirect("/trending");
  }

  return (
    <SpaceXLanding
      profile={viewer.profile}
      isConfigured={viewer.isConfigured}
    />
  );
}

function LandingFallback() {
  return <div className="min-h-dvh w-full bg-black" />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<LandingFallback />}>
      <LandingContent />
    </Suspense>
  );
}
