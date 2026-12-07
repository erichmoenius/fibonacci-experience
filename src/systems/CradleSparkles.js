import * as THREE from "three";

// Local version of the reference's 260-particle dust cloud. Shared background
// dust stays untouched; DNA clouds sample the existing beads, not new strands.
export class CradleSparkles {
  constructor(bubble, helices) {
    this.clouds = [];
    this.geometries = [];
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uHigh: { value: 0 },
        uPixelRatio: { value: 1 },
      },
      vertexShader: /* glsl */ `
        uniform float uTime,uHigh,uPixelRatio;
        attribute float aPhase,aSize,aMembrane,aPalette;
        varying vec3 vTint;varying float vOpacity;
        void main(){
          vec3 p=position,membrane=p;
          membrane.x*=1.5;membrane*=1.+.14*membrane.x;
          membrane.y*=1.-.2*exp(-pow(membrane.x+.1,2.)*5.);
          membrane+=normalize(position)*.05*sin(membrane.x*3.+uTime*.7)*sin(membrane.y*3.-uTime*.5);
          membrane*=1.+.012*sin(uTime*1.3);
          p=mix(p,membrane,aMembrane);
          p+=uHigh*.12*vec3(sin(uTime*.9+aPhase),sin(uTime*1.3+aPhase*1.7),cos(uTime*1.1+aPhase*.6));
          float sparkle=pow(.5+.5*sin(uTime*(10.+aPhase*1.7)+aPhase),2.);
          sparkle*=.65+.35*sin(uTime*6.3+aPhase*2.7);
          // Gain reveals more particles; bright cores retain saturated colour
          // even with quiet high-band input, instead of becoming white emitters.
          float threshold=fract(aPhase*7.13)*.75;
          vOpacity=smoothstep(threshold,threshold+.08,uHigh)*sparkle;
          vTint=aPalette<.5?vec3(.002,.65,1.):aPalette<1.5?vec3(.38,.002,1.):vec3(1.,.45,.002);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
          gl_PointSize=aSize*uPixelRatio*(1.+1.5*sparkle);
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vTint;varying float vOpacity;
        void main(){float r=length(gl_PointCoord*2.-1.);if(r>1.)discard;
          float coverage=1.-smoothstep(.15,1.,r);
          gl_FragColor=vec4(vTint*(.72+.28*coverage),vOpacity*coverage);
          #include <colorspace_fragment>
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      toneMapped: false,
    });
    let seed = 505031;
    const random = () =>
      (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
    const direction = () => {
      const y = 1 - 2 * random(),
        a = random() * Math.PI * 2,
        r = Math.sqrt(1 - y * y);
      return new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a));
    };
    const cloud = (parent, count, membrane, position) => {
      const data = {
        position: [],
        aPhase: [],
        aSize: [],
        aMembrane: [],
        aPalette: [],
      };
      for (let i = 0; i < count; i++) {
        data.position.push(...position().toArray());
        data.aPhase.push(random() * Math.PI * 2);
        data.aSize.push(1.6 + random() * 1.4);
        data.aMembrane.push(membrane);
        data.aPalette.push(i % 3);
      }
      const geometry = new THREE.BufferGeometry();
      for (const [key, values] of Object.entries(data))
        geometry.setAttribute(
          key,
          new THREE.Float32BufferAttribute(values, key === "position" ? 3 : 1),
        );
      geometry.computeBoundingSphere();
      geometry.boundingSphere.radius = membrane
        ? 2.5
        : geometry.boundingSphere.radius + 0.25;
      const points = new THREE.Points(geometry, this.material);
      points.name = membrane
        ? "Membrane molecular sparkles"
        : "DNA molecular sparkles";
      // Glass is drawn at order 2; retain coloured sparkle cores over its glow.
      points.renderOrder = 3;
      points.visible = false;
      parent.add(points);
      this.clouds.push(points);
      this.geometries.push(geometry);
    };
    cloud(bubble, 260, 1, () =>
      direction().multiplyScalar(0.98 + random() * 0.28),
    );
    for (const { spin, energyMaterial } of helices) {
      const beads = spin.children.filter(
        (object) => object.isMesh && object.material === energyMaterial,
      );
      cloud(spin, 72, 0, () =>
        beads[Math.floor(random() * beads.length)].position
          .clone()
          .add(direction().multiplyScalar(0.22 + random() * 0.35)),
      );
    }
  }

  update(time, energy) {
    this.material.uniforms.uTime.value = time;
    this.material.uniforms.uHigh.value = energy;
    this.material.uniforms.uPixelRatio.value = Math.min(
      globalThis.devicePixelRatio || 1,
      2,
    );
    for (const points of this.clouds) points.visible = energy > 0;
  }

  dispose() {
    for (const points of this.clouds) points.removeFromParent();
    for (const geometry of this.geometries) geometry.dispose();
    this.material.dispose();
  }
}
