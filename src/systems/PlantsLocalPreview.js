/** Dev-server snapshot only. Static Plants remains the disabled default. */
const snapshot = typeof __PLANTS_LOCAL_PREVIEW__ === "undefined" ? [] : __PLANTS_LOCAL_PREVIEW__;

export function plantsLocalPhotoPool(content, originals, preview = snapshot) {
  if (content !== "plants" || !Array.isArray(preview) || preview.length !== 5) return originals;
  const paths = new Set(originals.map(photo => photo.path));
  if (paths.size !== originals.length || originals.length + preview.length > 75
      || new Set(preview.map(photo => photo.path)).size !== 5
      || preview.some(photo => !photo.localPreview || !photo.path.startsWith("derived/")
        || paths.has(photo.path) || !(photo.width > 0 && photo.height > 0))) return originals;
  // Keep all original records, then reuse the existing balanced repetition algorithm.
  return Object.freeze([...originals, ...preview.map(photo => Object.freeze({ ...photo }))]);
}
