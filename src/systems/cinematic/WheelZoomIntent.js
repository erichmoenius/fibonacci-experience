import * as THREE from "three";

/** Wheel movement intent only: no input listeners and no camera writes. */
export class WheelZoomIntent {
  constructor() {
    this.target = new THREE.Vector3();
    this.next = new THREE.Vector3();
    this.direction = new THREE.Vector3();
    this.offset = new THREE.Vector3();
    this.center = new THREE.Vector3();
    this.scale = new THREE.Vector3();
    this.cancel();
  }

  configure(profile) { this.profile = profile; this.cancel(); }
  cancel() { this.pending = false; }

  queue(event, position, direction) {
    if (!this.profile || event.ctrlKey || event.metaKey || event.buttons
      || !Number.isFinite(event.deltaY) || !event.deltaY) return;
    const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? (event.target.clientHeight || 800) : 1;
    const delta = THREE.MathUtils.clamp(event.deltaY * units, -300, 300);
    if (!this.pending) this.target.copy(position);
    this.profile.focus.getWorldPosition(this.center);
    const distance = Math.max(1, this.target.distanceTo(this.center));
    this.target.addScaledVector(direction, distance * (1 - Math.exp(delta * 0.0015)));
    this.pending = true;
  }

  advance(position, basePosition, delta) {
    if (!this.pending || !Number.isFinite(delta) || delta <= 0) return null;
    // Constrain the full requested path first, so repeated notches cannot tunnel
    // through a protected body or retain a hidden target beyond a boundary.
    this.constrain(position, this.target, basePosition);
    this.next.copy(position).lerp(this.target, 1 - Math.exp(-12 * Math.min(delta, 0.1)));
    if (this.next.distanceToSquared(this.target) < 1e-8) {
      this.next.copy(this.target);
      this.cancel();
    }
    return this.next;
  }

  constrain(position, target, basePosition) {
    const profile = this.profile;
    this.direction.subVectors(target, position);
    const length = this.direction.length();
    if (length < 1e-10) return;
    this.direction.divideScalar(length);
    let allowed = length;
    this.offset.subVectors(position, basePosition);
    const projection = this.offset.dot(this.direction);
    const discriminant = projection ** 2 + profile.travelLimit ** 2 - this.offset.lengthSq();
    if (this.offset.length() > profile.travelLimit && projection >= 0) allowed = 0;
    else if (discriminant >= 0) allowed = Math.min(allowed, Math.max(0, -projection + Math.sqrt(discriminant)));
    if (profile.verticalLimit !== undefined && Math.abs(this.direction.y) > 1e-10) {
      profile.focus.getWorldPosition(this.center);
      const edge = this.center.y + Math.sign(this.direction.y) * profile.verticalLimit;
      allowed = Math.min(allowed, Math.max(0, (edge - position.y) / this.direction.y));
    }
    for (const body of profile.bodies) {
      body.getWorldPosition(this.center);
      body.getWorldScale(this.scale);
      const radius = (body.geometry.parameters.radius || 0) * Math.max(this.scale.x, this.scale.y, this.scale.z) + 0.6;
      this.offset.subVectors(position, this.center);
      const projection = this.offset.dot(this.direction);
      const c = this.offset.lengthSq() - radius * radius;
      if (c < 0) {
        // Existing mouse flight may already be inside a guard. Permit escape,
        // without snapping the camera or allowing deeper wheel penetration.
        if (projection < 0) allowed = 0;
        continue;
      }
      const discriminant = projection * projection - c;
      if (discriminant < 0) continue;
      const entry = -projection - Math.sqrt(discriminant);
      if (entry >= 0 && entry < allowed) allowed = Math.max(0, entry - 0.001);
    }
    target.copy(position).addScaledVector(this.direction, allowed);
  }
}

/** Main-theme opt-ins; Earth keeps its accepted theme-owned wheel path. */
export function themeWheelProfile(theme, name) {
  const flight = theme?.flight;
  if (!flight || !["space", "galaxy", "planetary", "human", "molecular"].includes(name)) return null;
  if (name === "planetary") {
    const solar = theme.solarSystem;
    return { focus: solar.sun, travelLimit: 160, verticalLimit: flight.verticalLimit,
      bodies: [solar.sun, ...[...solar.planets.values()].map(planet => planet.body), solar.moon] };
  }
  const bodies = name === "space" ? [theme.engine.core.innerCore]
    : name === "galaxy" ? [theme.galaxy.specialStar.core] : [theme.transporter];
  return { focus: name === "space" ? theme.engine.object : name === "galaxy" ? theme.galaxy.group : theme.group,
    travelLimit: flight.travelLimit, bodies: bodies.filter(Boolean) };
}
