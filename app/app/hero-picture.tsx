"use client";

// The black hole on the home page. A still picture shows at once. The live one takes over when the
// page is ready, unless the visitor prefers less motion or the computer can't keep up.

import { sitePath } from "@/lib/site-path";
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { useStill } from "@/components/scene/stage";

const Live = lazy(() => import("./hero-live"));

export function HeroPicture() {
  const host = useRef<HTMLDivElement>(null);
  const still = useStill();
  const [ready, setReady] = useState(false);
  const [seen, setSeen] = useState(true);
  useEffect(() => {
    const wait = setTimeout(() => setReady(true), 300);
    const watch = new IntersectionObserver(([entry]) => setSeen(entry!.isIntersecting));
    if (host.current) watch.observe(host.current);
    return () => { clearTimeout(wait); watch.disconnect(); };
  }, []);
  return <div className="hero-picture" ref={host} aria-hidden="true" inert>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={sitePath("/worlds/black-hole.jpg")} alt="" />
    {ready && !still && <Suspense fallback={null}><Live paused={!seen} onStop={() => setReady(false)} /></Suspense>}
  </div>;
}
