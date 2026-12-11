import { Suspense } from "react";
import { AstroShell } from "@/components/AstroShell";
import { CosmicSkeleton } from "@/components/CosmicSkeleton";
import { FeedExperience } from "@/components/FeedExperience";
import { getFeedPosts, getViewerContext } from "@/lib/astrospace-data";

async function TrendingContent() {
  const viewer = await getViewerContext();
  const posts = await getFeedPosts({
    feedType: "trending",
    viewerId: viewer.userId,
  });

  return (
    <AstroShell
      profile={viewer.profile}
      isConfigured={viewer.isConfigured}
      isR2Ready={viewer.isR2Ready}
    >
      <FeedExperience
        feedType="trending"
        initialPosts={posts}
        profile={viewer.profile}
        isConfigured={viewer.isConfigured}
        isR2Ready={viewer.isR2Ready}
      />
    </AstroShell>
  );
}

export default function TrendingPage() {
  return (
    <Suspense fallback={<CosmicSkeleton />}>
      <TrendingContent />
    </Suspense>
  );
}
