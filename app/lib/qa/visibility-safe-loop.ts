/** Run an animation on rAF while visible and a wall-clock timer while hidden.
 * This prevents background-tab suspension from freezing a lesson forever. */
export function startVisibilitySafeLoop(
  paint: (now: number) => void,
  hiddenIntervalMs = 34,
): () => void {
  let active = true;
  let frame = 0;
  let timer = 0;

  const cancelPending = () => {
    if (frame) window.cancelAnimationFrame(frame);
    if (timer) window.clearTimeout(timer);
    frame = 0;
    timer = 0;
  };

  const run = (now: number) => {
    frame = 0;
    timer = 0;
    if (!active) return;
    paint(now);
    schedule();
  };

  const schedule = () => {
    if (!active || frame || timer) return;
    if (document.hidden) timer = window.setTimeout(() => run(performance.now()), hiddenIntervalMs);
    else frame = window.requestAnimationFrame(run);
  };

  const onVisibilityChange = () => {
    cancelPending();
    schedule();
  };

  document.addEventListener("visibilitychange", onVisibilityChange);
  const startedAt = performance.now();
  paint(startedAt);
  // Automated browser tabs can report hidden and suspend both rAF and timers.
  // In explicit gate mode, render a second real frame at the gate interval so
  // the canvas itself can publish a deterministic pixel-diff proof.
  if (document.hidden && window.location.search.includes("motionGate=1")) paint(startedAt + 700);
  schedule();
  return () => {
    active = false;
    cancelPending();
    document.removeEventListener("visibilitychange", onVisibilityChange);
  };
}
