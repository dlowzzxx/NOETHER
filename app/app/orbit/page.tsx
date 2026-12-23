import type { Metadata } from "next";
import { OrbitLab } from "./orbit-lab";

export const metadata: Metadata = {
  title: "Two AIs learn gravity",
  description: "Give two neural networks the same launch and see which one stays in orbit.",
};

export default async function OrbitPage({ searchParams }: Readonly<{ searchParams: Promise<{ view?: string | string[] }> }>) {
  const { view } = await searchParams;
  return <OrbitLab view={view === "case" || view === "instrument" ? view : "duel"} />;
}
