import type { Metadata } from "next";
import { OrbitLab } from "./orbit-lab";

export const metadata: Metadata = {
  title: "Orbit Challenge — NOETHER",
  description: "Change an orbital launch and test whether an old AI learned gravity or merely replayed one saved orbit.",
};

export default function OrbitPage() {
  return <OrbitLab />;
}
