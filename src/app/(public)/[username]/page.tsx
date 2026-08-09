import { InfluencerPage } from "@/components";

type Props = {
  params: Promise<{
    username: string;
  }>;
};

export default async function InfluencerDetails({ params }: Props) {
  const { username } = await params;
  return <InfluencerPage username={username}></InfluencerPage>;
}
