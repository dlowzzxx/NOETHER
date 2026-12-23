"use client";

import { useEffect } from "react";
import { sitePath } from "@/lib/site-path";

/** Links shared before these pages had their own address, such as /orbit?view=case, still arrive. */
export function OldLinks() {
  useEffect(() => {
    const view = new URLSearchParams(window.location.search).get("view");
    if (view === "case") window.location.replace(sitePath("/orbit/case"));
    if (view === "instrument") window.location.replace(sitePath("/orbit/test"));
  }, []);
  return null;
}
