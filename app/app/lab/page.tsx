import type { Metadata } from "next";
import { GravityRuleLab } from "./gravity-rule-lab";

export const metadata: Metadata = {
  title: "Change the rule of gravity",
  description: "Make gravity fade faster or pull weaker, and compare the orbit with ordinary gravity.",
};

export default function LabPage() {
  return <GravityRuleLab />;
}
