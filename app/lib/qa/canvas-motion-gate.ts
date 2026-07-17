/**
 * Production-safe opt-in probe for the release motion gate.
 *
 * The in-app browser exposes canvas elements through a read-only DOM proxy, so
 * getContext() cannot be called from its evaluator. With ?motionGate=1 the
 * canvas performs the exact release hash itself and publishes only the hash.
 * Normal learners pay no sampling cost.
 */
export function armCanvasMotionGate(canvas: HTMLCanvasElement): () => void {
  if (!window.location.search.includes("motionGate=1")) return () => undefined;

  const sample = () => {
    const context = canvas.getContext("2d");
    if (!context || canvas.width < 1 || canvas.height < 1) return;
    try {
      const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
      let hash = 0;
      for (let index = 0; index < data.length; index += 97) {
        hash = (hash * 31 + data[index]!) >>> 0;
      }
      canvas.dataset.motionHash = String(hash);
    } catch {
      canvas.dataset.motionHash = "unavailable";
    }
  };

  sample();
  const interval = window.setInterval(sample, 350);
  return () => window.clearInterval(interval);
}
