// Fibonacci integration registry, deliberately outside the portable core.
let activeReference = null;
export const getAudioReference = () => activeReference;
export function registerAudioReference(reference) {
  if (activeReference && activeReference !== reference) throw Error("Audio reference already mounted");
  activeReference = reference;
}
export function releaseAudioReference(reference) {
  if (activeReference === reference) activeReference = null;
}
