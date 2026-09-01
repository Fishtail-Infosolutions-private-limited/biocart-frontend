import { Suspense } from "react";
import InfluencerPage from "@/components/pages/public/influencerPage";
import { StorefrontSkeleton } from "@/components/features/public/StorefrontSkeleton";
import { StorefrontResponse } from "@/lib/types";

type Props = {
  params: Promise<{
    username: string;
  }>;
};

/**
 * Server-side prefetch of influencer profile + products for instant LCP.
 * Without this, the page is fully client-rendered and the browser cannot
 * discover the LCP product image until React hydrates + API responds (~4s).
 */
async function prefetchInfluencerData(
  username: string
): Promise<StorefrontResponse | null> {
  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
  try {
    const res = await fetch(
      `${apiUrl}/influencers/${encodeURIComponent(username)}/profile?page=1`,
      {
        headers: { Accept: "application/json" },
        next: { revalidate: 60 },
      }
    );
    if (!res.ok) {
      // Try fallback endpoint without /profile
      const fallback = await fetch(
        `${apiUrl}/influencers/${encodeURIComponent(username)}?page=1`,
        {
          headers: { Accept: "application/json" },
          next: { revalidate: 60 },
        }
      );
      if (!fallback.ok) return null;
      return fallback.json();
    }
    return res.json();
  } catch {
    return null;
  }
}

export default async function InfluencerDetails({ params }: Props) {
  const { username } = await params;

  // Prefetch on the server so initial HTML contains product data & images
  const initialData = await prefetchInfluencerData(username);

  return (
    <Suspense fallback={<StorefrontSkeleton />}>
      <InfluencerPage username={username} initialData={initialData} />
    </Suspense>
  );
}
