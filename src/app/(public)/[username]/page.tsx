import { Suspense } from "react";
import { InfluencerPage } from "@/components";
import { StorefrontSkeleton } from "@/components/features/public";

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
