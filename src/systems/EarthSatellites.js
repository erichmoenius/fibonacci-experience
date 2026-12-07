import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const TAU = Math.PI * 2;
export const EARTH_SATELLITES = Object.freeze([
  { number: 1, title: "CITIES", color: 0x23c8ff },
  { number: 2, title: "COUNTRIES", color: 0xffc648 },
  { number: 3, title: "WATER", color: 0x245bdb },
  { number: 4, title: "ANIMALS", color: 0x46d46b },
  { number: 5, title: "EVENTS", color: 0xff6038 },
  { number: 6, title: "ETHNICITY", color: 0xb367ed },
  { number: 7, title: "PLANTS", color: 0xb5dc36 },
].map(Object.freeze));
export const SATELLITE_RADIUS = 0.28;
export const ORBIT_RADIUS = 4.2;
// Preserve the existing HOME framing; include the outermost spacecraft's wings.
export const EARTH_WORLD_RADIUS = ORBIT_RADIUS + 0.8;

const ORBITS = [
  [3.65, 0.32, 0.00, 104, 0.08],
  [3.90, -0.46, 0.16, 123, -0.06],
  [4.25, 0.61, -0.12, 146, 0.07],
  [3.80, -0.72, 0.10, 112, -0.09],
  [4.30, 0.44, -0.10, 158, 0.05],
  [4.05, -0.56, 0.14, 134, -0.07],
  [4.15, 0.78, -0.14, 174, 0.06],
];

// A shared, analytic studio reflection keeps metal legible in Earth's shader-lit
// scene without adding lights, textures or an environment map to the scene.
function spacecraftMaterial(color, { panel = false, emissive = false } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { baseColor: { value: new THREE.Color(color) } },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec2 vUv;
      void main() {
        vec4 positionView = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = -positionView.xyz;
        vUv = uv;
        gl_Position = projectionMatrix * positionView;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 baseColor;
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec2 vUv;
      void main() {
        vec3 N = normalize(vNormal), V = normalize(vView);
        vec3 L = normalize(mat3(viewMatrix) * vec3(-0.85, 0.35, 0.65));
        float diffuse = max(dot(N, L), 0.0);
        float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
        float specular = pow(max(dot(N, normalize(L + V)), 0.0), ${panel ? "70.0" : "32.0"});
        vec3 color = baseColor * (0.25 + 0.85 * diffuse)
          + vec3(0.65, 0.79, 1.0) * (0.17 * rim + 0.65 * specular);
        ${panel ? `
          vec2 cell = abs(fract(vUv * vec2(5.0, 8.0)) - 0.5);
          vec2 width = max(fwidth(vUv * vec2(5.0, 8.0)), vec2(0.008));
          vec2 line = smoothstep(vec2(0.46) - width, vec2(0.46) + width, cell);
          color = mix(color, vec3(0.19, 0.38, 0.60), max(line.x, line.y) * 0.65);
        ` : ""}
        ${emissive ? "color += baseColor * 0.65;" : ""}
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}

/** Theme 4 visuals only. No input handlers, gateways, or camera writes. */
export class EarthSatellites {
  constructor(container) {
    this.group = new THREE.Group();
    this.group.name = "EarthSatellites";
    this.group.rotation.x = 0.24;
    container.add(this.group);
    this.time = 0;
    this.materials = [
      spacecraftMaterial(0xb7c5d5), spacecraftMaterial(0x092e83, { panel: true }),
      spacecraftMaterial(0xb69a59), spacecraftMaterial(0x42c8e8, { emissive: true }),
    ];
    // Reuse the existing narrow thermal band as the destination color accent.
    this.accentMaterials = EARTH_SATELLITES.map(definition => {
      const material = this.materials[2].clone();
      material.uniforms.baseColor.value.setHex(definition.color);
      return material;
    });
    const shapes = {
      box: new THREE.BoxGeometry(1, 1, 1),
      cylinder: new THREE.CylinderGeometry(0.5, 0.5, 1, 12),
      dish: new THREE.SphereGeometry(1, 12, 6, 0, TAU, 0, Math.PI * 0.42),
    };
    this.geometries = [];
    this.satellites = EARTH_SATELLITES.map((definition, index) => {
      const craft = new THREE.Group();
      craft.name = `Sat ${definition.number} — ${definition.title}`;
      craft.userData = { ...definition };
      const parts = this.materials.map(() => []);
      const transform = new THREE.Object3D();
      const part = (shape, material, position, scale, rotation = [0, 0, 0]) => {
        transform.position.set(...position);
        transform.scale.set(...scale);
        transform.rotation.set(...rotation);
        transform.updateMatrix();
        parts[material].push(shapes[shape].clone().applyMatrix4(transform.matrix));
      };
      const cylindrical = index === 2 || index === 5;
      const tall = index === 1 || index === 6;
      part(cylindrical ? "cylinder" : "box", 0, [0, 0, 0],
        [0.26, tall ? 0.40 : 0.28, 0.25], cylindrical ? [Math.PI / 2, 0, 0] : [0, 0, 0]);
      part("box", 2, [0, -0.04, 0], [0.275, 0.10, 0.26]);
      // Paired wings, cruciform arrays, a single sail and swept arrays give
      // each destination a recognizable silhouette without large color blobs.
      const wings = index === 3 ? [0, Math.PI / 2, Math.PI, -Math.PI / 2]
        : index === 6 ? [0] : [0, Math.PI];
      for (const angle of wings) {
        const swept = index === 4 ? 0.30 : index === 5 ? -0.22 : 0;
        const span = index === 6 ? 0.45 : index === 3 ? 0.28 : 0.35;
        const radial = 0.20 + span / 2;
        part("box", 0, [Math.cos(angle) * 0.23, Math.sin(angle) * 0.23, 0],
          [0.25, 0.025, 0.025], [0, 0, angle]);
        const at = [Math.cos(angle) * radial, Math.sin(angle) * radial, 0];
        part("box", 0, at, [span + 0.025, 0.25, 0.035], [0, swept, angle]);
        part("box", 1, [at[0], at[1], 0.021], [span, 0.225, 0.014], [0, swept, angle]);
        part("box", 1, [at[0], at[1], -0.021], [span, 0.225, 0.014], [0, swept, angle]);
      }
      if (index === 0 || index === 4 || index === 5) {
        part("dish", 0, [0, 0.20, 0.04], [0.13, 0.055, 0.13], [0.55, 0, 0]);
      } else {
        part("box", 0, [0, 0.23, 0], [0.018, 0.24, 0.018]);
        part("box", 0, [0, 0.33, 0], [index === 1 ? 0.27 : 0.14, 0.014, 0.014]);
      }
      if (index === 2) part("cylinder", 0, [0, 0, 0.18], [0.18, 0.18, 0.18], [Math.PI / 2, 0, 0]);
      part("box", 3, [0, 0.045, 0.133], [0.075, 0.018, 0.012]);
      parts.forEach((pieces, material) => {
        if (!pieces.length) return;
        const geometry = mergeGeometries(pieces);
        pieces.forEach(piece => piece.dispose());
        this.geometries.push(geometry);
        const mesh = new THREE.Mesh(geometry, material === 2 ? this.accentMaterials[index] : this.materials[material]);
        mesh.name = ["Hull and antenna", "Solar cells", "Thermal foil", "Telemetry light"][material];
        craft.add(mesh);
      });
      this.group.add(craft);
      return craft;
    });
    Object.values(shapes).forEach(shape => shape.dispose());
    this.update(0);
  }

  update(delta) {
    if (this.disposed || !Number.isFinite(delta)) return;
    // Integrate elapsed seconds; ignore negative clocks and cap tab-resume jumps.
    this.time += THREE.MathUtils.clamp(delta, 0, 0.25);
    this.satellites.forEach((craft, index) => {
      const [radius, inclination, node, period, spin] = ORBITS[index];
      const phase = this.time * TAU / period + index * TAU / 7 + 0.12;
      const x = Math.cos(phase) * radius;
      const y = Math.sin(phase) * radius * Math.cos(inclination);
      craft.position.set(x * Math.cos(node) - y * Math.sin(node),
        x * Math.sin(node) + y * Math.cos(node), Math.sin(phase) * radius * Math.sin(inclination));
      craft.rotation.set(0.25 + index * 0.13, this.time * spin * 0.45 + index * 0.31,
        this.time * spin + index * 0.47);
    });
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.group.removeFromParent();
    this.geometries.forEach(geometry => geometry.dispose());
    this.materials.forEach(material => material.dispose());
    this.accentMaterials.forEach(material => material.dispose());
  }
}
