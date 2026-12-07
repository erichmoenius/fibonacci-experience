import * as THREE from "three";

// Anatomical left/right (the figure's left is screen-right in the front view).
const GATEWAYS = [
  [1, "Microcosmos", "Abdomen", "#ff3535", "body", 0, .575],
  [2, "Structures", "Pelvis", "#ff931f", "body", 0, .47],
  [3, "Technology Old", "Upper left hand", "#ffe234", "L", 1, .78],
  [4, "Technology New", "Upper right hand", "#50ed65", "R", -1, .78],
  [5, "AI/IT", "Brain", "#26efff", "body", 0, .95],
  [6, "Logos", "Extended right hand", "#4278ff", "body", -1, .77],
  [7, "Return to Origin", "Heart", "#858b96", "body", .035, .74],
  [8, "(Bio-)Tech", "Extended left hand", "#bb65ff", "body", 1, .77],
];

// Theme 05's shared core/stem geometry, canvas sprites and explicit ownership.
// Numbered development markers remain separate from Journey routing.
export class VitruvianGateways {
  constructor(model, body) {
    this.group = new THREE.Group();
    this.group.name = "VitruvianKnowledgeGateways";
    body.add(this.group);
    this.geometries = [new THREE.IcosahedronGeometry(.025, 1),
      new THREE.CylinderGeometry(.003, .003, 1, 6)];
    this.materials = [];
    this.textures = [];
    model.updateWorldMatrix(true, true);
    const anatomy = [];
    model.traverse(o => { if (o.isMesh && o.name.startsWith("Anatomy")) anatomy.push(o); });
    const base = anatomy.find(o => /horizontal.arms/.test(o.name));
    base.geometry.computeBoundingBox();
    const baseBounds = base.geometry.boundingBox;
    const height = baseBounds.max.y - baseBounds.min.y;
    const point = new THREE.Vector3();
    const axis = new THREE.Vector3(0, 1, 0);
    this.markers = GATEWAYS.map(([number, name, location, color, part, side, level]) => {
      const mesh = part === "body" ? base : anatomy.find(o => new RegExp(`${part}.raised.arm`).test(o.name));
      mesh.geometry.computeBoundingBox();
      const bounds = mesh.geometry.boundingBox;
      // Hand targets lie in the distal palm, inset from the fingertip extrema.
      // Central targets use anatomical height fractions; every final attachment
      // is snapped to an actual surface vertex, never to the circle/square.
      const x = Math.abs(side) === 1
        ? (side > 0 ? bounds.max.x : bounds.min.x) * .86
        : side * height;
      const y = part === "body" ? baseBounds.min.y + height * level
        : bounds.min.y + (bounds.max.y - bounds.min.y) * level;
      const positions = mesh.geometry.attributes.position;
      let nearest = Infinity, vertexIndex = 0;
      for (let i = 0; i < positions.count; i++) {
        const distance = (positions.getX(i) - x) ** 2 + (positions.getY(i) - y) ** 2
          + .15 * (positions.getZ(i) - bounds.max.z) ** 2;
        if (distance < nearest) { nearest = distance; vertexIndex = i; }
      }
      point.fromBufferAttribute(positions, vertexIndex);
      const node = new THREE.Group();
      node.name = `${String(number).padStart(2, "0")} — ${name}`;
      node.userData = { number, category: name, location, color, inactive: number === 7,
        sourceMesh: mesh.name, vertexIndex };
      node.position.copy(this.group.worldToLocal(mesh.localToWorld(point.clone())));
      this.group.add(node);
      const material = new THREE.MeshBasicMaterial({ color, toneMapped: false });
      this.materials.push(material);
      // A short forward stem lifts the badge away from the luminous wireframe.
      const stem = new THREE.Mesh(this.geometries[1], material);
      stem.scale.y = .075;
      stem.quaternion.setFromUnitVectors(axis, new THREE.Vector3(0, 0, 1));
      stem.position.z = .0375;
      node.add(stem);
      const core = new THREE.Mesh(this.geometries[0], material);
      core.position.z = .075;
      node.add(core);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 256;
      const ctx = canvas.getContext("2d");
      ctx.beginPath(); ctx.arc(128, 128, 114, 0, Math.PI * 2);
      ctx.fillStyle = number === 7 ? "#1c2028" : "#050918"; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = number === 7 ? 6 : 10;
      if (number === 7) ctx.setLineDash([15, 12]);
      ctx.stroke();
      ctx.fillStyle = number === 7 ? "#a4a9b2" : "#ffffff";
      ctx.font = "bold 112px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(String(number).padStart(2, "0"), 128, 132);
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      const labelMaterial = new THREE.SpriteMaterial({ map: texture, depthWrite: false,
        depthTest: false, toneMapped: false });
      const label = new THREE.Sprite(labelMaterial);
      label.name = `Gateway ${number} number`;
      label.position.z = .09;
      label.scale.set(.145, .145, 1);
      label.renderOrder = 4;
      node.add(label);
      this.materials.push(labelMaterial); this.textures.push(texture);
      return node;
    });
  }

  setOriginEnergized(energized) {
    const node = this.markers[6];
    node.userData.inactive = !energized;
    if (Boolean(node.userData.energized) === energized) return;
    node.userData.energized = energized;
    // The existing golden development badge also signals Journey readiness.
    const color = energized ? "#ffd567" : "#858b96";
    node.userData.color = color;
    for (const mesh of node.children.filter(child => child.isMesh)) mesh.material.color.set(color);
    const texture = node.children.find(child => child.isSprite).material.map;
    const ctx = texture.image.getContext("2d");
    ctx.clearRect(0, 0, 256, 256);
    ctx.setLineDash(energized ? [] : [15, 12]);
    ctx.beginPath(); ctx.arc(128, 128, 114, 0, Math.PI * 2);
    ctx.fillStyle = energized ? "#29200c" : "#1c2028"; ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = energized ? 12 : 6;
    ctx.shadowColor = color; ctx.shadowBlur = energized ? 12 : 0; ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = energized ? "#fff4cc" : "#a4a9b2";
    ctx.fillText("07", 128, 132);
    texture.needsUpdate = true;
  }

  dispose() {
    this.group.removeFromParent();
    this.geometries.forEach(geometry => geometry.dispose());
    this.materials.forEach(material => material.dispose());
    this.textures.forEach(texture => texture.dispose());
  }
}
