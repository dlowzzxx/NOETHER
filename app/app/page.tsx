import { NoetherLab } from "./noether-lab";

interface HomeProps {
  readonly searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export default async function Home({ searchParams }: HomeProps) {
  const params = searchParams ? await searchParams : {};
  return <NoetherLab entryContext={params.demo === "orbit-v1" ? "cosmos" : "direct"} />;
}
