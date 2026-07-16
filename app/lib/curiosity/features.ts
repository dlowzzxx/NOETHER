export const CURIOSITY_FEATURES = Object.freeze({
  curiosityRoot: true,
  pressureWorld: true,
  artemisLive1: true,
  pinnLive1: true,
  gptTools: false,
  newtonCannonball: false,
  aiMirror: false,
});

export type CuriosityFeature = keyof typeof CURIOSITY_FEATURES;

export function featureEnabled(feature: CuriosityFeature): boolean {
  return CURIOSITY_FEATURES[feature];
}
