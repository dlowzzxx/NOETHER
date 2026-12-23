import { sitePath } from "@/lib/site-path";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/ui/kit";
import { WORLDS } from "@/lib/worlds";
import { HeroPicture } from "./hero-picture";

export const metadata: Metadata = {
  title: "Noether",
  description: "Physics you can play with: fly into a black hole, go around the Moon, and break the rules of gravity.",
};

export default function HomePage() {
  const [first, ...rest] = WORLDS;
  return <>
    <SiteHeader />
    <main className="home">
      <a className="hero" href={sitePath(first!.href)}>
        <HeroPicture />
        <div>
          <h1>Physics you can play with</h1>
          <p>Fly into a black hole, go around the Moon, and break the rules of gravity to see what happens.</p>
          <span className="button main">Fly into the black hole</span>
        </div>
      </a>
      <h2>Pick a world</h2>
      <ul className="grid">{rest.map((world) => <li key={world.id}><a href={sitePath(world.href)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={sitePath(`/worlds/${world.id}.jpg`)} alt="" loading="lazy" />
        <h3>{world.name}</h3>
        <p>{world.line}</p>
      </a></li>)}</ul>
      <footer className="foot">
        <p>Every world says what is measured, what is theory and what was simplified. Named after Emmy Noether, who showed why symmetry keeps things constant. <a href="https://github.com/dlowzzxx/NOETHER">See the code</a></p>
      </footer>
    </main>
  </>;
}
