import * as THREE from "three";
import { PlasmaBlob } from "./HistoricalPlasmaBlobA12.js";
import { getAudioReference } from "../../dev/AudioReferenceRegistry.js";

// Compatibility for accepted theme hooks/readouts. In the Fibonacci app this
// borrows the one global instrument; isolated legacy fixtures retain A12 behavior.
export class BlobAuraReferenceA12 {
  constructor(parent, isExplore) {
    this.isExplore = isExplore;
    this.shared = getAudioReference();
    this._enabled = true;
    this.group = new THREE.Group();
    this.group.name = this.shared ? "AlmightyBlobCompatibilityView" : "A12HistoricalBlobReference";
    this.group.position.set(-15, 8, 8);
    this.group.visible = false;
    parent.add(this.group);
    this.blob = this.shared?.reference.blob ?? new PlasmaBlob(this.group);
    if (!this.shared) this.blob.applyPreset("nebula"); // Exact historical SpaceTheme preset.
    this.keydown = event => {
      if (event.code !== "KeyB" || event.repeat || event.ctrlKey || event.metaKey || event.altKey
        || event.target?.closest?.("input, textarea, select, [contenteditable]") || !this.isExplore()) return;
      this.enabled = !this.enabled;
      this.syncVisibility();
    };
    if (!this.shared) window.addEventListener("keydown", this.keydown);
  }

  get enabled() { return this.shared ? this.shared.enabled : this._enabled; }
  set enabled(value) {
    if (this.shared) this.shared.setEnabled(value);
    else this._enabled = Boolean(value);
  }

  syncVisibility() {
    this.shared?.syncVisibility();
    const explore = this.isExplore();
    this.group.visible = explore && this.enabled;
    return explore;
  }

  update(audio, time) {
    if (this.shared) { this.syncVisibility(); return; }
    if (!this.syncVisibility()) return;
    // Same frame, same sample and clock as the Sun; no FFT read or new envelope.
    // Continue updating while B-hidden so toggling back cannot retain a stale kick.
    this.blob.update(audio ?? {}, time);
    // Historical SpaceTheme overrides only the body AFTER PlasmaBlob.update.
    // The original aura keeps its bass/energy/kick pulse independently.
    const breath = 1.0 + Math.sin(time * 0.25) * 0.18;
    this.blob._mesh.scale.setScalar(this.blob.cfg.scale * breath);
  }

  destroy() {
    if (this.disposed) return;
    this.disposed = true;
    window.removeEventListener("keydown", this.keydown);
    if (!this.shared) this.blob.destroy();
    this.group.removeFromParent();
  }
}
