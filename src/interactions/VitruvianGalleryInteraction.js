import * as THREE from "three";
import { EarthGalleryInteraction } from "./EarthGalleryInteraction.js";
import { VITRUVIAN_GALLERIES } from "../config/vitruvianGalleries.js";
import { HumanGalleryRoom } from "../systems/HumanGalleryRoom.js";
import { CitiesGalleryControls } from "../ui/CitiesGalleryControls.js";

// Page-session progress only: survives theme recreation, never written to storage.
const completedVisits = new Set();

// Called only by the verified Space-arrival completion hook, never on disposal.
export function resetVitruvianVisitsAfterReturn() { completedVisits.clear(); }

// Same thin adapter as Theme 05. Pointer guards, room hold, look, optical zoom,
// image inspection, Escape/back and resource cleanup are inherited unchanged.
export class VitruvianGalleryInteraction extends EarthGalleryInteraction {
  constructor(theme, cameraDirector, gui, eventWindow = window, documentRoot = document) {
    super({ container: theme.container, flight: theme.flight,
      earth: { group: theme.modelPivot }, satellites: { group: theme.modelPivot } },
    cameraDirector, eventWindow, documentRoot);
    this.owner = theme;
    this.completedVisits = completedVisits;
    for (const gallery of this.galleries.values()) gallery.controls.dispose();
    this.galleries = new Map(VITRUVIAN_GALLERIES.map(config => [config.number, {
      config, room: null, controls: new CitiesGalleryControls(gui, cameraDirector.camera, config),
    }]));
    this.activeGallery = this.galleries.get(1);
    this.progress = documentRoot.createElement("div");
    this.progress.dataset.vitruvianProgress = "";
    this.progress.setAttribute("role", "status");
    this.progress.style.cssText = "position:fixed;left:20px;bottom:24px;z-index:900;padding:10px 14px;border:1px solid #405569;border-radius:8px;background:#08121fdf;color:#edf7ff;font:13px system-ui;pointer-events:none";
    documentRoot.body.appendChild(this.progress);
    this.syncProgress();
  }

  syncProgress() {
    const complete = completedVisits.size === this.galleries.size;
    this.owner.gateways?.setOriginEnergized(complete);
    this.theme.cradleGateway = this.owner.originGateway;
    if (this.owner.originGateway) this.owner.originGateway.gateway.enabled = complete;
    const text = `Knowledge gateways · ${completedVisits.size} / 7`
      + (complete ? " · Return to Origin energized" : "");
    if (this.progress.textContent !== text) this.progress.textContent = text;
    this.progress.hidden = Boolean(this.opened) || this.director.mode !== "explore";
  }

  hit(event) {
    if (event.target !== this.canvas || !this.owner.modelPivot.visible || !this.owner.gateways) return false;
    const bounds = this.canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return false;
    const camera = this.director.camera;
    camera.updateWorldMatrix(true, false);
    this.owner.modelPivot.updateWorldMatrix(true, true);
    this.pointer.set((event.clientX - bounds.left) / bounds.width * 2 - 1,
      -(event.clientY - bounds.top) / bounds.height * 2 + 1);
    this.raycaster.setFromCamera(this.pointer, camera);
    // Match the visible numbered badges. No oversized entry halos around the
    // closely spaced torso markers. 07 uses the same guarded release path but
    // routes to the Journey gateway only after seven completed unique visits.
    const badges = this.owner.gateways.markers.filter(m => this.galleries.has(m.userData.number)
      || (m.userData.number === 7 && this.owner.originGateway?.gateway.enabled))
      .map(m => m.children.find(child => child.isSprite));
    const number = this.raycaster.intersectObjects(badges, false)[0]?.object.parent.userData.number;
    return number === 7 ? this.owner.originGateway.id : number ?? false;
  }

  open(number = 1) {
    if (this.opened || this.disposed || !this.owner.gateways || !this.owner.modelPivot.visible
      || this.director.mode !== "explore" || this.director.isInJourney() || this.owner.transitSystem?.active) return false;
    const gallery = this.galleries.get(number);
    if (!gallery) return false;
    gallery.room ??= new HumanGalleryRoom(this.owner.container, gallery.config);
    const rotation = this.owner.modelPivot.rotation.clone();
    const target = this.owner.rotationTarget.clone();
    if (!super.open(number)) return false;
    // Local canvas placeholders are ready synchronously. An unsuccessful or
    // interrupted entry never creates a completed visit; theme exit uses dispose.
    this.entry = { number, rotation, target, successful: this.room.monitors.length === 25
      && this.room.monitors.every(m => m.userData.photoStatus === "ready") };
    this.syncProgress();
    return true;
  }

  showControls() {
    super.showControls();
    this.back.textContent = "Back to Vitruvian";
    this.controls.dataset.vitruvianGallery = this.activeGallery.config.id;
  }

  close() {
    if (!this.opened || this.disposed) return;
    const entry = this.entry;
    super.close();
    this.owner.modelPivot.rotation.copy(entry.rotation);
    this.owner.rotationTarget.copy(entry.target);
    this.owner.rotationDragging = false;
    if (entry.successful) completedVisits.add(entry.number);
    this.entry = null;
    this.syncProgress();
  }

  update() {
    super.update();
    this.syncProgress();
  }

  dispose() {
    if (this.disposed) return;
    super.dispose();
    this.entry = null;
    this.progress.remove();
  }
}
