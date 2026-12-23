import type { Metadata } from "next";
import { OldLinks } from "./old-links";
import { OrbitLab } from "./orbit-lab";

export const metadata: Metadata = {
  title: "Two AIs learn gravity",
  description: "Give two neural networks the same launch and see which one stays in orbit.",
};

export default function OrbitPage() {
  return <><OldLinks /><OrbitLab view="duel" /></>;
}
