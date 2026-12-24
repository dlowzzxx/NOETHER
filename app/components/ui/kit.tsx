"use client";

import { sitePath } from "@/lib/site-path";
import { useEffect, useRef, type ReactNode, type Ref } from "react";
import { CODE_URL, WORLDS } from "@/lib/worlds";

function Star() {
  return <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.6L12 17.4l-5.9 3.2 1.2-6.6L2.5 9.4l6.6-.9z" /></svg>;
}

/** The bar at the top of every page: the name, and a menu with every world. */
export function SiteHeader({ current, children }: Readonly<{ current?: string; children?: ReactNode }>) {
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = (event: Event) => {
      const node = menu.current;
      if (!node?.open) return;
      if (event instanceof KeyboardEvent) {
        if (event.key !== "Escape") return;
        node.open = false;
        node.querySelector("summary")?.focus();
      } else if (!node.contains(event.target as Node)) node.open = false;
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", close);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", close);
    };
  }, []);
  return <header className="site-header">
    <a className="site-name" href={sitePath("/")}>Noether</a>
    {children}
    {!current && <a className="star" href={CODE_URL}><Star />Star<span> on GitHub</span></a>}
    <details className="menu" ref={menu}>
      <summary>All worlds</summary>
      <nav aria-label="All worlds">
        {WORLDS.map((world) => <a key={world.id} href={sitePath(world.href)} aria-current={world.id === current ? "page" : undefined}>{world.name}</a>)}
        <a className="star" href={CODE_URL}><Star />Star on GitHub</a>
      </nav>
    </details>
  </header>;
}

export interface Tab {
  readonly id: string;
  readonly label: string;
  readonly href?: string;
}

/**
 * The one layout every world uses: the picture fills the window, and the words and controls float over it.
 * On a phone they become a sheet that slides up over the picture.
 * `tools` sit on the picture itself, for things that change the view and not the physics.
 */
export function World({ id, tabs, tab, onTab, stage, tools, children }: Readonly<{
  id: string;
  tabs?: readonly Tab[];
  tab?: string;
  onTab?: (id: string) => void;
  stage: ReactNode;
  tools?: ReactNode;
  children: ReactNode;
}>) {
  const strip = useRef<HTMLElement>(null);
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    const row = strip.current;
    const active = row?.querySelector<HTMLElement>("[aria-current]");
    if (row && active) row.scrollTo({ left: active.offsetLeft - row.clientWidth / 2 + active.clientWidth / 2 });
    panel.current?.scrollTo({ top: 0 });
  }, [tab]);
  return <div className="world">
    <SiteHeader current={id}>
      {tabs && <nav className="tabs" ref={strip} aria-label="Parts of this world">
        {tabs.map((item) => item.href
          ? <a key={item.id} href={sitePath(item.href)} aria-current={item.id === tab ? "page" : undefined}>{item.label}</a>
          : <button key={item.id} type="button" aria-current={item.id === tab ? "step" : undefined} onClick={() => onTab?.(item.id)}>{item.label}</button>)}
      </nav>}
    </SiteHeader>
    <main className="world-body">
      <section className="stage" aria-label="Simulation">
        {stage}
        {tools && <div className="stage-tools">{tools}</div>}
      </section>
      <section className="panel" ref={panel} aria-label="Explanation and controls">{children}</section>
    </main>
  </div>;
}

export function Slider({ label, value, shown, min, max, step, disabled, hint, inputRef, onChange }: Readonly<{
  label: string;
  value: number;
  shown: string;
  min: number;
  max: number;
  step: number;
  disabled?: boolean;
  hint?: string;
  inputRef?: Ref<HTMLInputElement>;
  onChange: (value: number) => void;
}>) {
  return <label className="slider">
    <span>{label}</span><output>{shown}</output>
    <input ref={inputRef} type="range" min={min} max={max} step={step} value={value} disabled={disabled} onChange={(event) => onChange(Number(event.target.value))} />
    {hint && <small>{hint}</small>}
  </label>;
}

/** Pick one of a few options. */
export function Choice<T extends string | number>({ label, options, value, disabled, onChange }: Readonly<{
  label: string;
  options: readonly Readonly<{ id: T; label: string }>[];
  value: T | null;
  disabled?: boolean;
  onChange: (id: T) => void;
}>) {
  return <fieldset className="choice" disabled={disabled}>
    <legend>{label}</legend>
    <div>{options.map((option) => <button key={option.id} type="button" aria-pressed={value === option.id} onClick={() => onChange(option.id)}>{option.label}</button>)}</div>
  </fieldset>;
}

export function Facts({ items }: Readonly<{ items: readonly (readonly [string, ReactNode])[] }>) {
  return <dl className="facts">{items.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>;
}

export function More({ title, open, onToggle, children }: Readonly<{ title: string; open?: boolean; onToggle?: (open: boolean) => void; children: ReactNode }>) {
  return <details className="more" open={open} onToggle={onToggle ? (event) => onToggle(event.currentTarget.open) : undefined}>
    <summary>{title}</summary><div>{children}</div>
  </details>;
}

/** Says plainly what is measured, what is theory and what is made up for teaching. */
export function Truth({ items }: Readonly<{ items: readonly (readonly [string, string])[] }>) {
  return <More title="What is real here?"><ul className="truth">{items.map(([what, status]) => <li key={what}><b>{what}</b> {status}</li>)}</ul></More>;
}

export function LineKey({ items }: Readonly<{ items: readonly (readonly [color: string, label: string])[] }>) {
  return <ul className="line-key" aria-label="Line colours">{items.map(([color, label]) => <li key={label}><i style={{ background: color }} />{label}</li>)}</ul>;
}
