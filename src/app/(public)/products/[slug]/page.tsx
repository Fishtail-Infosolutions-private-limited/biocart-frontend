import { Suspense } from "react";
import SingleProductPage, { ProductDetailSkeleton } from "@/components/pages/public/singleProductPage";

type Props = {
  params: Promise<{
    slug: string;
  }>;
  searchParams?: Promise<{
    id?: string;
    collection?: string;
  }>;
};

export default async function ProductDetailsPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const query = searchParams ? await searchParams : undefined;

  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <SingleProductPage
        idOrSlug={slug}
        initialId={query?.id}
        collectionSlug={query?.collection}
      />
    </Suspense>
  );
}
