import { Suspense } from "react";
import { AstroShell } from "@/components/AstroShell";
import { CosmicSkeleton } from "@/components/CosmicSkeleton";
import { ProfileView } from "@/components/ProfileView";
import { getFeedPosts, getViewerContext } from "@/lib/astrospace-data";

async function ProfileContent({
  searchParams,
}: {
  searchParams: Promise<{ authError?: string }>;
}) {
  const [viewer, params] = await Promise.all([
    getViewerContext(),
    searchParams,
  ]);

  const [myPosts, savedPosts] = viewer.userId
    ? await Promise.all([
        getFeedPosts({ feedType: "mine", viewerId: viewer.userId }),
        getFeedPosts({ feedType: "saved", viewerId: viewer.userId }),
      ])
    : [[], []];

  return (
    <AstroShell
      profile={viewer.profile}
      isConfigured={viewer.isConfigured}
      isR2Ready={viewer.isR2Ready}
    >
      <ProfileView
        profile={viewer.profile}
        email={viewer.email}
        isConfigured={viewer.isConfigured}
        isR2Ready={viewer.isR2Ready}
        myPosts={myPosts}
        savedPosts={savedPosts}
        authError={params.authError ?? null}
      />
    </AstroShell>
  );
}

export default function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ authError?: string }>;
}) {
  return (
    <Suspense fallback={<CosmicSkeleton />}>
      <ProfileContent searchParams={searchParams} />
    </Suspense>
  );
}
