export const EARTH_NIGHT_SKY_DEFAULTS = Object.freeze({
  milkyWayBrightness: 0.45, starDensity: 1, twinkleStrength: 0.08, starColourStrength: 0.35,
});
export const EARTH_NIGHT_SKY_LIMITS = Object.freeze({
  milkyWayBrightness: Object.freeze([0, 1.5]),
  starDensity: Object.freeze([0.25, 1.5]),
  twinkleStrength: Object.freeze([0, 0.25]),
  starColourStrength: Object.freeze([0, 1]),
});
// Like the existing theme-owned flight/audio settings, retain unsaved tuning
// across theme switches. The root G GUI supplies the existing disk Save/Load.
export const EARTH_NIGHT_SKY_SETTINGS = { ...EARTH_NIGHT_SKY_DEFAULTS };
export function sanitizeEarthNightSkySetting(property, value) {
  const [min, max] = EARTH_NIGHT_SKY_LIMITS[property];
  return Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : EARTH_NIGHT_SKY_DEFAULTS[property];
}

export const EARTH_AUDIO_REACTIVITY_DEFAULTS = Object.freeze({
  // Start at the proven Blob-driven range; saved GUI strengths still win.
  enabled: true, bassStrength: 5, midStrength: 1, highStrength: 1,
});
// Earth-only session settings, serialized by the existing root G Save/Load.
export const EARTH_AUDIO_REACTIVITY_SETTINGS = { ...EARTH_AUDIO_REACTIVITY_DEFAULTS };
export function sanitizeEarthAudioStrength(value) {
  return Number.isFinite(value) ? Math.max(0, Math.min(5, value)) : 1;
}
// Audio excursions have separate safe ceilings from the manual GUI baselines.
// Twinkle stays below 1 so the shader's emitted light cannot become negative.
export const EARTH_AUDIO_RENDER_LIMITS = Object.freeze({
  milkyWayBrightness: 4, starIntensity: 4, twinkleStrength: 0.8,
});
