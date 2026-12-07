import * as THREE from "three";
import { SphericalTravellerFlight } from "./SphericalTravellerFlight.js";
import { EARTH_RADIUS } from "./EarthGlobe.js";

/** Theme 04 dolly intent, applied through the existing flight displacement.
 * CameraDirector remains the only camera-pose writer. FreeFlight is unchanged.
 */
export class EarthTravellerFlight extends SphericalTravellerFlight {
  constructor(options) {
    super(options);
    this.minDistance = EARTH_RADIUS + 0.6;
    this.maxDistance = 24;
    this.zoomPosition = new THREE.Vector3();
    this.zoomDirection = new THREE.Vector3();
    this.baseFromEarth = new THREE.Vector3();
  }

  bindWheel(director, galleryOpen) {
    this.dispose();
    this.director = director;
    this.galleryOpen = galleryOpen;
    this.canvas = director.freeFlight.target;
    this.wheelHandler = event => {
      if (event.target !== this.canvas) return;
      // Contain scrolling only on the viewport, including during camera handoffs.
      // GalleryOpticalZoom's earlier canvas listener retains its FOV behavior.
      event.preventDefault();
      event.stopPropagation();
      if (event.ctrlKey || !Number.isFinite(event.deltaY) || !event.deltaY || !this.canZoom()) return;
      const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? (this.canvas.clientHeight || 800) : 1;
      const radius = director.position.distanceTo(this.orbitCenter);
      this.zoomTarget = THREE.MathUtils.clamp((this.zoomTarget ?? radius)
        * Math.exp(THREE.MathUtils.clamp(event.deltaY * units, -300, 300) * 0.0015),
      this.minDistance, Math.max(this.maxDistance, director.basePosition.distanceTo(this.orbitCenter)));
    };
    this.canvas.addEventListener("wheel", this.wheelHandler, { passive: false });
  }

  canZoom() {
    const director = this.director;
    const pointer = director?.freeFlight.pointer;
    return Boolean(director && director.mode === "explore" && !director.isInJourney()
      && !this.galleryOpen() && !pointer.active && !pointer.rmbActive
      && Math.hypot(this.rmbThrustVelocity, this.rmbStrafeVelocity) <= 0.02);
  }

  syncZoomOwnership() {
    if (!this.canZoom()) this.zoomTarget = undefined;
  }

  update(delta, horizontalMovement, verticalPointerY, orbiting, traveling, chorded,
    currentPosition, basePosition, cameraForward, cameraRight) {
    this.syncZoomOwnership();
    super.update(delta, horizontalMovement, verticalPointerY, orbiting, traveling, chorded,
      currentPosition, basePosition, cameraForward, cameraRight);
    this.zoomPosition.copy(basePosition).add(this.displacement);
    this.zoomDirection.subVectors(this.zoomPosition, this.orbitCenter);
    const radius = this.zoomDirection.length();
    if (radius > 1e-8) this.zoomDirection.divideScalar(radius);
    else this.zoomDirection.subVectors(currentPosition, this.orbitCenter).normalize();
    if (!this.zoomDirection.lengthSq()) this.zoomDirection.set(0, 0, 1);

    let distance = Math.max(this.minDistance, radius);
    if (this.zoomTarget !== undefined) {
      // Respect the existing displacement sphere as well as Earth distance.
      // Intersect this radial line with the flight boundary to avoid clamping
      // back on the next frame after zooming from an off-axis viewpoint.
      this.baseFromEarth.subVectors(basePosition, this.orbitCenter);
      const projection = this.baseFromEarth.dot(this.zoomDirection);
      const discriminant = Math.max(0, this.travelLimit ** 2
        - this.baseFromEarth.lengthSq() + projection ** 2);
      const reach = Math.sqrt(discriminant);
      const min = Math.max(this.minDistance, projection - reach);
      const max = Math.max(min, Math.min(Math.max(this.maxDistance, this.baseFromEarth.length()), projection + reach));
      this.zoomTarget = THREE.MathUtils.clamp(this.zoomTarget, min, max);
      distance += (this.zoomTarget - distance) * (1 - Math.exp(-12 * Math.max(0, Math.min(delta, 0.1))));
      if (Math.abs(distance - this.zoomTarget) < 0.0001) {
        distance = this.zoomTarget;
        this.zoomTarget = undefined;
      }
    }
    this.zoomPosition.copy(this.orbitCenter).addScaledVector(this.zoomDirection, distance);
    this.displacement.subVectors(this.zoomPosition, basePosition);
  }

  reset() {
    super.reset();
    this.zoomTarget = undefined;
  }

  dispose() {
    if (this.wheelHandler) this.canvas.removeEventListener("wheel", this.wheelHandler);
    this.wheelHandler = undefined;
    this.zoomTarget = undefined;
  }
}
