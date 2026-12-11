import { Suspense } from "react";
import { AstroShell } from "@/components/AstroShell";
import { CosmicSkeleton } from "@/components/CosmicSkeleton";
import { FeedExperience } from "@/components/FeedExperience";
import { getFeedPosts, getViewerContext } from "@/lib/astrospace-data";

async function CommunityContent() {
  const viewer = await getViewerContext();
  const posts = await getFeedPosts({
    feedType: "community",
    viewerId: viewer.userId,
  });

  return (
    <AstroShell
      profile={viewer.profile}
      isConfigured={viewer.isConfigured}
      isR2Ready={viewer.isR2Ready}
    >
      <FeedExperience
        feedType="community"
        initialPosts={posts}
        profile={viewer.profile}
        isConfigured={viewer.isConfigured}
        isR2Ready={viewer.isR2Ready}
      />
    </AstroShell>
  );
}

export default function CommunityPage() {
  return (
    <Suspense fallback={<CosmicSkeleton />}>
      <CommunityContent />
    </Suspense>
  );
}
