import { SingleProductPage } from "@/components/pages/public";

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function ProductDetailsPage({ params }: Props) {
  const { slug } = await params;
  return <SingleProductPage idOrSlug={slug} />;
}
