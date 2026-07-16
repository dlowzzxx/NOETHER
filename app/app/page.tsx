import type { Metadata } from "next";
import { CuriosityWorkbench } from "@/components/workbench/curiosity-workbench";

export const metadata: Metadata = {
  title: "NOETHER — The Curiosity Engine",
  description: "Turn a question into a map you can think through and a world you can touch.",
};

export default function CuriosityEnginePage() {
  return <CuriosityWorkbench />;
}
