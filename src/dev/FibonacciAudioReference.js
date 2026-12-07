import * as THREE from "three";
import { AlmightyBlobReference } from "../audio/reference/AlmightyBlobReference.js";
import { getAudioReference, registerAudioReference, releaseAudioReference } from "./AudioReferenceRegistry.js";

// One DEV-only app-owned view. Themes borrow compatibility views, never visuals.
export class FibonacciAudioReference {
  constructor(app) {
    const existing = getAudioReference();
    if (existing) return existing;
    this.app = app;
    this.settings = { visible: true };
    this.reference = new AlmightyBlobReference();
    this.scene = new THREE.Scene();
    this.scene.add(this.reference.group);
    this.camera = new THREE.PerspectiveCamera(45, 1, .1, 30);
    this.camera.position.z = 10;
    this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.setSize(232, 232);
    this.renderer.setClearColor(0x000000, 0);
    this.root = document.createElement("div");
    this.root.dataset.almightyBlobLab = "";
    this.root.setAttribute("aria-hidden", "true");
    this.root.style.cssText = "position:fixed;left:16px;top:64px;width:min(232px,32vw);z-index:1200;pointer-events:none;border:1px solid #536a8560;border-radius:12px;background:#050b1699;overflow:hidden";
    const title = document.createElement("div");
    title.textContent = "ALMIGHTY BLOB · AUDIO REFERENCE";
    title.style.cssText = "padding:9px 8px 0;color:#dcecff;font:10px system-ui;letter-spacing:.6px;text-align:center";
    const caption = document.createElement("div");
    caption.textContent = "DEV · B toggles visibility";
    caption.style.cssText = "padding:0 8px 9px;color:#90a8bd;font:10px system-ui;text-align:center";
    this.renderer.domElement.style.cssText = "display:block;width:100%;height:auto;pointer-events:none";
    this.root.append(title, this.renderer.domElement, caption);
    document.body.appendChild(this.root);
    this.folder = app.gui.addFolder("DEV / Almighty Blob");
    // Global visibility is independent of per-theme root G presets.
    this.folder.save = () => ({ controllers: {}, folders: {} });
    this.folder.load = () => this.folder;
    this.folder.add(this.settings, "visible").name("Visible (B)").listen().onChange(() => this.syncVisibility());
    this.keydown = event => {
      if (event.code !== "KeyB" || event.repeat || event.ctrlKey || event.metaKey || event.altKey
        || event.target?.closest?.("input, textarea, select, [contenteditable]")) return;
      this.setEnabled(!this.enabled);
    };
    window.addEventListener("keydown", this.keydown);
    registerAudioReference(this);
    this.syncVisibility();
  }

  get enabled() { return this.settings.visible; }
  setEnabled(visible) { this.settings.visible = Boolean(visible); this.syncVisibility(); }

  syncVisibility() {
    if (this.disposed) return false;
    const blocked = this.app.journeyDirector.isActive() || this.app.transitSystem.active
      || this.app.cameraDirector.mode === "travel";
    const visible = this.enabled && !blocked;
    this.root.hidden = !visible;
    this.reference.setVisible(visible);
    return visible;
  }

  update(sample, time) {
    if (this.disposed) return;
    this.lastInput = sample; // Read-only identity of the existing AudioManager sample.
    this.reference.update(sample, time); // Exactly once per app frame, also while hidden.
    if (this.syncVisibility()) this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    window.removeEventListener("keydown", this.keydown);
    this.folder.destroy();
    this.reference.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.root.remove();
    releaseAudioReference(this);
  }
}

if (import.meta.hot) import.meta.hot.dispose(() => getAudioReference()?.dispose());
