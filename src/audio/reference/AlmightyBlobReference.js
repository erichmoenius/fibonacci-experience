import * as THREE from "three";
import { PlasmaBlob } from "./HistoricalPlasmaBlob.js";

const normalized = value => Number.isFinite(value) ? THREE.MathUtils.clamp(value, 0, 1) : 0;

// Portable Three.js instrument. No audio capture, DOM, GUI, input listeners,
// renderer, application state or navigation dependencies. See README.md here.
export class AlmightyBlobReference {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = "AlmightyBlobAudioReference";
    this.blob = new PlasmaBlob(this.group);
    this.blob.applyPreset("nebula");
    this.sample = { bass: 0, mid: 0, high: 0, energy: 0, beat: false, kick: false };
    this.time = 0;
  }

  update(sample, time) {
    if (this.disposed) return;
    for (const band of ["bass", "mid", "high", "energy"]) this.sample[band] = normalized(sample?.[band]);
    this.sample.beat = sample?.beat === true;
    this.sample.kick = sample?.kick === true;
    if (Number.isFinite(time)) this.time = time;
    this.blob.update(this.sample, this.time);
    // Exact proven A12 response: original aura pulse plus Space-style body breath.
    const breath = 1 + Math.sin(this.time * .25) * .18;
    this.blob._mesh.scale.setScalar(this.blob.cfg.scale * breath);
  }

  setVisible(visible) { this.group.visible = Boolean(visible); }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.blob.destroy();
    this.group.removeFromParent();
  }
}
