import type { Metadata } from "next";
import { OrbitLab } from "../orbit-lab";

export const metadata: Metadata = {
  title: "Test the orbit yourself",
  description: "Fly the orbit that was used to judge an AI, and see what is wrong with it.",
};

export default function Page() {
  return <OrbitLab view="instrument" />;
}
