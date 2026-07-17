/**
 * Production-safe opt-in probe for the release motion gate.
 *
 * The in-app browser exposes canvas elements through a read-only DOM proxy, so
 * getContext() cannot be called from its evaluator. With ?motionGate=1 the
 * canvas performs the exact release hash itself and publishes only the hash.
 * Normal learners pay no sampling cost.
 */
export function recordCanvasMotionFrame(canvas: HTMLCanvasElement): void {
  if (!window.location.search.includes("motionGate=1") || canvas.dataset.motionAnimates === "true") return;
  const context = canvas.getContext("2d");
  if (!context || canvas.width < 1 || canvas.height < 1) return;
  try {
    const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let hash = 0;
    for (let index = 0; index < data.length; index += 97) {
      hash = (hash * 31 + data[index]!) >>> 0;
    }
    const value = String(hash);
    canvas.dataset.motionHash = value;
    if (!canvas.dataset.motionFirstHash) canvas.dataset.motionFirstHash = value;
    else if (canvas.dataset.motionFirstHash !== value) canvas.dataset.motionAnimates = "true";
  } catch {
    canvas.dataset.motionHash = "unavailable";
  }
}

export function resetCanvasMotionGate(canvas: HTMLCanvasElement | null): void {
  if (!canvas) return;
  delete canvas.dataset.motionFirstHash;
  delete canvas.dataset.motionHash;
  delete canvas.dataset.motionAnimates;
}

export function armCanvasMotionGate(canvas: HTMLCanvasElement): () => void {
  if (!window.location.search.includes("motionGate=1")) return () => undefined;

  const sample = () => {
    recordCanvasMotionFrame(canvas);
  };

  sample();
  const interval = window.setInterval(sample, 350);
  return () => window.clearInterval(interval);
}
