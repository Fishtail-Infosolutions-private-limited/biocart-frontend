import { Suspense } from "react";
import { notFound } from "next/navigation";
import CollectionPage from "@/components/pages/public/collectionPage";
import { StorefrontSkeleton } from "@/components/features/public/StorefrontSkeleton";
import { PublicCollectionItem } from "@/lib/api/public/influencerHome";

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

async function fetchCollectionBySlug(
  slug: string
): Promise<PublicCollectionItem | null> {
  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

  try {
    const bySlug = await fetch(
      `${apiUrl}/public/collections/slug/${encodeURIComponent(slug)}`,
      {
        headers: { Accept: "application/json" },
        next: { revalidate: 30 },
      }
    );

    if (bySlug.ok) {
      const json = await bySlug.json();
      return json?.data || null;
    }

    if (/^\d+$/.test(slug)) {
      const byId = await fetch(`${apiUrl}/public/collections/${slug}`, {
        headers: { Accept: "application/json" },
        next: { revalidate: 30 },
      });
      if (byId.ok) {
        const json = await byId.json();
        return json?.data || null;
      }
    }

    return null;
  } catch {
    return null;
  }
}

export default async function PublicCollectionPage({ params }: Props) {
  const { slug } = await params;
  const decodedSlug = (() => {
    try {
      return decodeURIComponent(slug);
    } catch {
      return slug;
    }
  })();

  const collection = await fetchCollectionBySlug(decodedSlug);

  if (!collection) {
    notFound();
  }

  return (
    <Suspense fallback={<StorefrontSkeleton />}>
      <CollectionPage collection={collection} />
    </Suspense>
  );
}
