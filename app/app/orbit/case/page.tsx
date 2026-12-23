import type { Metadata } from "next";
import { OrbitLab } from "../orbit-lab";

export const metadata: Metadata = {
  title: "The broken test",
  description: "An AI looked wrong. The answer sheet was worse.",
};

export default function Page() {
  return <OrbitLab view="case" />;
}
