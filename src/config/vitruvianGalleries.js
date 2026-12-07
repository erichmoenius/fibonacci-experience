export const VITRUVIAN_GALLERIES = Object.freeze([
  [1, "microcosmos", "Microcosmos", 0xff3535],
  [2, "structures", "Structures", 0xff931f],
  [3, "technology-old", "Technology Old", 0xffe234],
  [4, "technology-new", "Technology New", 0x50ed65],
  [5, "ai-it", "AI/IT", 0x26efff],
  [6, "logos", "Logos", 0x4278ff],
  [8, "bio-tech", "(Bio-)Tech", 0xbb65ff],
].map(([number, id, name, color]) => Object.freeze({
  number, id: "vitruvian-" + id, name, color,
  content: "vitruvian-placeholders", placeholderLabel: "VITRUVIAN", layout: "SPHERICAL",
  home: Object.freeze({ pictureSize: 100, gap: 12, radius: 0 }),
})));
