import * as THREE from "three";

// Theme-owned session settings; the existing root G Save/Load serializes them.
export const VITRUVIAN_AUDIO_SETTINGS = { enabled: true, bassStrength: 3, midStrength: 3, highStrength: 3 };

// One center/seed per disconnected luminous octahedron in the existing GLB.
// Keep all its triangles flashing together, without changing positions/indices.
function addSparkleSeeds(geometry) {
  const positions = geometry.attributes.position, indices = geometry.index;
  const roots = Uint32Array.from({ length: positions.count }, (_, i) => i);
  const find = i => {
    while (roots[i] !== i) { roots[i] = roots[roots[i]]; i = roots[i]; }
    return i;
  };
  for (let i = 0; i < indices.count; i += 3) {
    const root = find(indices.getX(i));
    roots[find(indices.getX(i + 1))] = root;
    roots[find(indices.getX(i + 2))] = root;
  }
  const centers = new Map();
  for (let i = 0; i < positions.count; i++) {
    const root = find(i), center = centers.get(root) ?? new THREE.Vector4(0, 0, 0, 0);
    center.x += positions.getX(i); center.y += positions.getY(i); center.z += positions.getZ(i); center.w++;
    centers.set(root, center);
  }
  for (const center of centers.values()) {
    center.divideScalar(center.w);
    const hash = Math.sin(center.x * 127.1 + center.y * 311.7 + center.z * 74.7) * 43758.5453;
    center.w = hash - Math.floor(hash);
  }
  const seeds = new Float32Array(positions.count * 4);
  for (let i = 0; i < positions.count; i++) centers.get(find(i)).toArray(seeds, i * 4);
  geometry.setAttribute("vitruvianSparkle", new THREE.BufferAttribute(seeds, 4));
}

export class VitruvianBassPulse {
  constructor(model) {
    this.kickDecay = 0;
    this.amount = { value: 0 };
    this.midAmount = { value: 0 };
    this.highAmount = { value: 0 };
    this.time = { value: 0 };
    this.body = new THREE.Group();
    this.body.name = "VitruvianBassBody";
    const content = new THREE.Group();
    content.name = "VitruvianOriginalBody";
    // Keep the frame outside the expansion pivot, including its material.
    const bodyNodes = model.children.filter(node => /^(Lattice|Vertices|Anatomy)/.test(node.name));
    bodyNodes.forEach(node => content.add(node));
    const center = new THREE.Box3().setFromObject(content).getCenter(new THREE.Vector3());
    this.body.position.copy(center);
    content.position.copy(center).negate();
    this.body.add(content);
    model.add(this.body);

    const materials = new Set();
    const vertexMaterials = new Set();
    content.traverse(object => {
      if (object.isMesh && /^(Lattice|Vertices)/.test(object.name)) materials.add(object.material);
      if (object.isMesh && /^Vertices/.test(object.name)) {
        addSparkleSeeds(object.geometry);
        vertexMaterials.add(object.material);
      }
    });
    for (const material of materials) {
      const isVertex = vertexMaterials.has(material);
      material.onBeforeCompile = shader => {
        shader.uniforms.uVitruvianBass = this.amount;
        shader.uniforms.uVitruvianMid = this.midAmount;
        shader.uniforms.uVitruvianHigh = this.highAmount;
        shader.uniforms.uVitruvianTime = this.time;
        const sparkleDefine = isVertex ? "#define VITRUVIAN_VERTEX_SPARKLES\n" : "";
        shader.vertexShader = `${sparkleDefine}varying vec3 vVitruvianPosition;
          #ifdef VITRUVIAN_VERTEX_SPARKLES
            attribute vec4 vitruvianSparkle;
            uniform float uVitruvianHigh;
            uniform float uVitruvianTime;
            varying vec2 vVitruvianSparkle;
          #endif
          ${shader.vertexShader}`
          .replace("#include <begin_vertex>", `#include <begin_vertex>
            vVitruvianPosition = position;
            #ifdef VITRUVIAN_VERTEX_SPARKLES
              float seed = vitruvianSparkle.w;
              float phase = fract(uVitruvianTime * (5.0 + seed * 7.0) + seed * 97.0);
              float density = min(0.10 + uVitruvianHigh * 0.40, 0.95);
              float flash = min(uVitruvianHigh, 1.0) * pow(1.0 - smoothstep(0.0, density, phase), 0.7);
              vVitruvianSparkle = vec2(flash, fract(seed * 31.7));
              if (uVitruvianHigh > 0.0) transformed = vitruvianSparkle.xyz + (position - vitruvianSparkle.xyz) * (1.0 + flash * 2.6);
            #endif`);
        shader.fragmentShader = `${sparkleDefine}uniform float uVitruvianBass;\nuniform float uVitruvianMid;\nuniform float uVitruvianHigh;\nuniform float uVitruvianTime;\nvarying vec3 vVitruvianPosition;
          #ifdef VITRUVIAN_VERTEX_SPARKLES
            varying vec2 vVitruvianSparkle;
          #endif
          ${shader.fragmentShader}`
          .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
            float energyBand = 0.5 + 0.5 * sin(vVitruvianPosition.y * 9.0 - uVitruvianTime * 4.0);
            totalEmissiveRadiance *= 1.0 + uVitruvianBass * (2.0 + 3.0 * energyBand);
            // Authored positions share one anatomical coordinate system. A
            // torso-centered distance sends packets outward to every extremity.
            float neuralDistance = length((vVitruvianPosition - vec3(0.0, 1.15, 0.04)) * vec3(1.0, 1.0, 0.6));
            float neuralPhase = neuralDistance * 18.0 - uVitruvianTime * 5.0;
            vec3 packets = pow(0.5 + 0.5 * cos(vec3(neuralPhase) + vec3(0.0, 2.0943951, 4.1887902)), vec3(10.0));
            float packet = max(max(packets.x, packets.y), packets.z);
            vec3 neuralTint = (packets.x * vec3(0.015, 0.8, 1.0)
              + packets.y * vec3(0.5, 0.015, 1.0)
              + packets.z * vec3(1.0, 0.32, 0.015)) / max(packets.x + packets.y + packets.z, 0.0001);
            // Tint locally so warm gold remains visible against electric blue.
            // Bass radiance remains in the result; Mid adds no deformation.
            float neuralEnergy = uVitruvianMid * packet;
            totalEmissiveRadiance = totalEmissiveRadiance * mix(vec3(1.0), neuralTint, min(neuralEnergy, 0.95))
              + neuralTint * neuralEnergy * 2.5;
            #ifdef VITRUVIAN_VERTEX_SPARKLES
              float palette = vVitruvianSparkle.y;
              vec3 sparkleColor = palette < 0.035 ? vec3(1.0)
                : palette < 0.36 ? vec3(0.005, 0.65, 1.0)
                : palette < 0.68 ? vec3(0.42, 0.005, 1.0) : vec3(1.0, 0.32, 0.005);
              // Replace locally with bounded radiance instead of adding RGB
              // on top of Bass/Mid, which would wash all flashes to white.
              totalEmissiveRadiance = mix(totalEmissiveRadiance, sparkleColor * 1.4,
                smoothstep(0.03, 0.45, vVitruvianSparkle.x));
            #endif`);
      };
      material.customProgramCacheKey = () => `vitruvian-bass-mid-high-v02-${isVertex}`;
      material.needsUpdate = true;
    }
  }

  update(audio, time, settings, allowed = true) {
    const high = Number.isFinite(audio?.high) ? THREE.MathUtils.clamp(audio.high, 0, 1) : 0;
    const highStrength = Number.isFinite(settings.highStrength) ? THREE.MathUtils.clamp(settings.highStrength, 0, 5) : 0;
    this.highAmount.value = allowed && settings.enabled ? high * highStrength : 0;
    const mid = Number.isFinite(audio?.mid) ? THREE.MathUtils.clamp(audio.mid, 0, 1) : 0;
    const midStrength = Number.isFinite(settings.midStrength) ? THREE.MathUtils.clamp(settings.midStrength, 0, 5) : 0;
    this.midAmount.value = allowed && settings.enabled ? mid * midStrength : 0;
    if (Number.isFinite(time)) this.time.value = time;
    const bass = Number.isFinite(audio?.bass) ? THREE.MathUtils.clamp(audio.bass, 0, 1) : 0;
    const strength = Number.isFinite(settings.bassStrength) ? THREE.MathUtils.clamp(settings.bassStrength, 0, 5) : 0;
    if (!allowed || !settings.enabled || strength === 0 || bass === 0) {
      this.resetBass();
      return;
    }
    // Independent copy of the Almighty Blob pulse. Average energy uses only
    // the bass contribution of AudioManager's (bass + mid + high) / 3.
    // No Reference Blob state, Mid, High or idle breathing enters this effect.
    if (audio.kick) this.kickDecay = 1;
    this.kickDecay *= .88;
    const energy = bass / 3;
    const pulse = 1 + bass * .18 + energy * .12 + this.kickDecay * .18;
    this.amount.value = Math.min((pulse - 1) * strength, 1.8);
    this.body.scale.setScalar(1 + Math.min(this.amount.value * .045, .055));
  }

  resetBass() {
    this.kickDecay = 0;
    this.amount.value = 0;
    this.body.scale.setScalar(1);
  }
}
