import { Suspense } from "react";
import InfluencerPage from "@/components/pages/public/influencerPage";
import { StorefrontSkeleton } from "@/components/features/public/StorefrontSkeleton";

type Props = {
  params: Promise<{
    username: string;
  }>;
};

export default async function InfluencerDetails({ params }: Props) {
  const { username } = await params;
  return (
    <Suspense fallback={<StorefrontSkeleton />}>
      <InfluencerPage username={username} />
    </Suspense>
  );
}
