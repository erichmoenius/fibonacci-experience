import * as THREE from "three";
import { CradleSparkles } from "./CradleSparkles.js";

const MEMBRANE_BASE_SCALE=2.2;

// Theme 05 v0.1: extracted from the owner's C:/dev/cradle.html reference.
// Visual objects only; renderer, camera, environment, input and loop stay app-owned.
const IRIDESCENT_VERTEX = /* glsl */ `
uniform float uTime; varying vec3 vN,vMV,vP;
#ifdef DNA
uniform mat4 uHelixInverse;uniform float uHelixLength;varying float vDnaProgress;
#endif
void main(){vec3 p=position;
#ifdef BUBBLE
p.x*=1.5;p*=1.+.14*p.x;p.y*=1.-.2*exp(-pow(p.x+.1,2.)*5.);
p+=normal*.05*sin(p.x*3.+uTime*.7)*sin(p.y*3.-uTime*.5);p*=1.+.012*sin(uTime*1.3);
#endif
#ifdef DNA
vDnaProgress=(uHelixInverse*modelMatrix*vec4(p,1.)).y/uHelixLength+.5;
#endif
vec4 mv=modelViewMatrix*vec4(p,1.);vN=normalize(normalMatrix*normal);vMV=mv.xyz;vP=p;gl_Position=projectionMatrix*mv;}`;

const IRIDESCENT_FRAGMENT = /* glsl */ `
uniform float uTime,uAlpha;varying vec3 vN,vMV,vP;
#ifdef DNA
uniform float uDnaEnergy,uDnaPhase;varying float vDnaProgress;
#endif
vec3 pal(float t){return .5+.5*cos(6.2832*(t+vec3(0.,.33,.67)));}
void main(){
#ifdef BUBBLE
vec3 n=normalize(cross(dFdx(vMV),dFdy(vMV)));
#else
vec3 n=normalize(vN);
#endif
vec3 v=normalize(-vMV);float f=pow(1.-abs(dot(n,v)),2.2);
vec3 c=pal(f*1.2+vP.y*.12+uTime*.03);c=mix(vec3(.1,.12,.35),c,.3+.7*f);
gl_FragColor=vec4(c*(.45+f*1.5),clamp(uAlpha+f*.8,0.,1.));
#ifdef DNA
// Two luminous crests travel along the helix axis, not around each bead.
float crest=pow(.5+.5*cos(6.2832*(vDnaProgress*2.-uTime*.45+uDnaPhase)),10.);
float wave=uDnaEnergy*crest;
float hue=fract(vDnaProgress+uDnaPhase);
vec3 accent=hue<.5?mix(vec3(.015,.75,1.),vec3(.02,.12,1.),hue*2.)
  :mix(vec3(.02,.12,1.),vec3(.48,.015,1.),(hue-.5)*2.);
gl_FragColor.rgb=mix(gl_FragColor.rgb,accent*(1.+5.*uDnaEnergy),wave);
gl_FragColor.a=mix(gl_FragColor.a,1.,wave);
#endif
}`;

const SKIN_VERTEX = /* glsl */ `
varying vec3 vN,vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);
vN=normalize(normalMatrix*normal);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`;

const SKIN_FRAGMENT = /* glsl */ `
varying vec3 vN,vV;void main(){vec3 n=normalize(vN),v=normalize(vV),L=normalize(vec3(-.4,.7,.6));
float d=dot(n,L),w=clamp(d*.5+.5,0.,1.);w*=w;
vec3 c=mix(vec3(.35,.08,.12),vec3(.95,.55,.5),w);float rim=pow(1.-max(dot(n,v),0.),3.);
c+=vec3(1.,.45,.3)*rim*.7+vec3(.3,.4,1.)*pow(max(-d,0.),2.)*.25;gl_FragColor=vec4(c,1.);}`;

export class CradlePrototype {
  constructor(parent) {
    this.group = new THREE.Group();
    this.group.name = "CradlePrototype-v0.1";
    // Match the reference's apparent scale at the existing 60-degree, z=5 HOME.
    this.group.scale.setScalar(5*Math.tan(Math.PI/6)/(13*Math.tan(Math.PI/8)));
    parent.add(this.group);
    this.root = new THREE.Group();
    this.group.add(this.root);
    this.time = 0;
    this.heartbeatKickDecay=0;
    this.heartbeatPulse=0;
    this.motionScale = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 0.25 : 1;
    this.materials = [];
    this.geometries = [];
    this.helices = [];

    const beadGeometry = new THREE.SphereGeometry(.16,16,12);
    const rungGeometry = new THREE.CylinderGeometry(.03,.03,1,6);
    this.geometries.push(beadGeometry,rungGeometry);
    const rungMaterial = this.createIridescentMaterial(false,.12);
    const helix = (length,turns,radius,position,rotation) => {
      const hold = new THREE.Group(), spin = new THREE.Group();
      const beadMaterial=this.createIridescentMaterial(false,.3,true);
      beadMaterial.uniforms.uHelixLength.value=length;
      beadMaterial.uniforms.uDnaPhase.value=this.helices.length*.17;
      for(let i=0;i<60;i++) {
        const t=i/59,y=(t-.5)*length,a=t*turns*6.2832;
        for(const offset of [0,Math.PI]) {
          const bead=new THREE.Mesh(beadGeometry,beadMaterial);
          bead.position.set(Math.cos(a+offset)*radius,y,Math.sin(a+offset)*radius);
          spin.add(bead);
        }
        if(i%2===0) {
          const rung=new THREE.Mesh(rungGeometry,rungMaterial);
          rung.position.y=y;rung.scale.y=2*radius;
          rung.rotation.z=Math.PI/2;rung.rotation.y=-a;spin.add(rung);
        }
      }
      hold.add(spin);hold.position.set(...position);hold.rotation.set(...rotation);
      hold.name=`Cradle DNA ${this.helices.length+1}`;
      this.root.add(hold);this.helices.push({hold,spin,baseY:position[1],energyMaterial:beadMaterial});
    };
    helix(15,2.2,.9,[-7.5,3,-4],[0,0,.9]);
    helix(14,2,.8,[7.5,-1,-3.5],[.3,0,-.7]);
    helix(12,1.8,.7,[3,-6.5,-7],[0,0,1.25]);
    helix(10,1.6,.5,[-4,-7,-9],[.2,0,-.5]);

    const bubbleGeometry=new THREE.SphereGeometry(1,96,96);
    this.geometries.push(bubbleGeometry);
    this.bubble=new THREE.Mesh(bubbleGeometry,this.createIridescentMaterial(true,.05));
    this.bubble.name="Cradle animated bubble";
    this.bubble.scale.setScalar(MEMBRANE_BASE_SCALE);this.bubble.position.x=-.6;
    this.bubble.renderOrder=2;this.root.add(this.bubble);

    const skin=new THREE.ShaderMaterial({vertexShader:SKIN_VERTEX,fragmentShader:SKIN_FRAGMENT});
    this.materials.push(skin);
    const sphere=new THREE.SphereGeometry(1,24,16);
    this.geometries.push(sphere);
    this.baby=new THREE.Group();this.baby.name="Cradle procedural fetus";
    const chain = points => {
      const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(p[0],p[1],p[2])));
      const radii=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(p[3],0,0)));
      const segments=points.length*14;
      for(let i=0;i<=segments;i++) {
        const mesh=new THREE.Mesh(sphere,skin),t=i/segments;
        mesh.position.copy(path.getPoint(t));mesh.scale.setScalar(radii.getPoint(t).x);
        this.baby.add(mesh);
      }
    };
    chain([[1.05,.55,0,.62],[.55,.35,0,.38],[.1,.15,0,.55],[-.45,-.05,0,.58],[-.95,-.25,0,.48],[-1.15,-.5,0,.3]]);
    chain([[1.58,.45,.1,.1],[1.5,.4,.12,.1]]);
    chain([[.8,.4,.38,.1],[.78,.38,.4,.1]]);
    for(const s of [1,-1]) {
      chain([[-.8,-.2,.3*s,.26],[-.15,-.55,.4*s,.2],[-.75,-.85,.35*s,.13],[-.95,-.9,.35*s,.12]]);
      chain([[.35,.1,.35*s,.17],[.55,-.25,.5*s,.13],[.85,0,.55*s,.14],[.9,.05,.55*s,.12]]);
    }
    this.baby.scale.setScalar(1.5);this.baby.rotation.y=-.35;
    this.baby.position.x=-.4;this.root.add(this.baby);
    this.sparkles=new CradleSparkles(this.bubble,this.helices);
  }

  createIridescentMaterial(bubble,alpha,dna=false) {
    const material=new THREE.ShaderMaterial({
      uniforms:{uTime:{value:0},uAlpha:{value:alpha},...(dna?{
        uDnaEnergy:{value:0},uDnaPhase:{value:0},uHelixLength:{value:1},uHelixInverse:{value:new THREE.Matrix4()},
      }:{})},defines:bubble?{BUBBLE:1}:dna?{DNA:1}:{},
      vertexShader:IRIDESCENT_VERTEX,fragmentShader:IRIDESCENT_FRAGMENT,
      transparent:true,depthWrite:false,side:THREE.DoubleSide,
      blending:bubble?THREE.AdditiveBlending:THREE.NormalBlending,
    });
    this.materials.push(material);
    return material;
  }

  update(delta,audio,settings) {
    if(this.disposed)return;
    const dt=Number.isFinite(delta)?Math.max(0,Math.min(delta,.1)):0;
    this.time+=dt*this.motionScale;
    const t=this.time;
    for(const material of this.materials)if(material.uniforms.uTime)material.uniforms.uTime.value=t;
    this.helices.forEach(({hold,spin,baseY},i)=>{
      spin.rotation.y=t*(.15+i*.05);
      // Reference's 60 Hz incremental bob, expressed without frame-rate drift.
      hold.position.y=baseY+.225*(Math.cos(i)-Math.cos(t*.4+i));
    });
    this.root.rotation.y=THREE.MathUtils.damp(this.root.rotation.y,Math.sin(t*.2)*.18,-60*Math.log(.95),dt);
    this.baby.position.y=Math.sin(t*.6)*.08;
    // Same historical Almighty Blob pulse, independent of the DEV reference.
    // Only the membrane's object scale changes; its original shader keeps running.
    if(audio) {
      const unit=value=>Number.isFinite(value)?THREE.MathUtils.clamp(value,0,1):0;
      if(audio.kick)this.heartbeatKickDecay=1;
      this.heartbeatKickDecay*=.88;
      const bass=unit(audio.bass),energy=unit(audio.energy);
      this.heartbeatPulse=bass===0&&energy===0&&this.heartbeatKickDecay<.0001
        ?0:.18*bass+.12*energy+.18*this.heartbeatKickDecay;
    } else {
      this.heartbeatKickDecay=0;this.heartbeatPulse=0;
    }
    const strength=Number.isFinite(settings?.bassStrength)?THREE.MathUtils.clamp(settings.bassStrength,0,5):0;
    const pulse=settings?.enabled===true?this.heartbeatPulse*strength/5:0;
    this.bubble.scale.setScalar(MEMBRANE_BASE_SCALE*(1+pulse));
    // Quiet mid-band lift at this receiver only; no new analyser or envelope.
    const mid=Number.isFinite(audio?.mid)?THREE.MathUtils.clamp(audio.mid,0,1):0;
    const midStrength=Number.isFinite(settings?.midStrength)?THREE.MathUtils.clamp(settings.midStrength,0,5):0;
    const dnaEnergy=settings?.enabled===true?Math.pow(mid,.35)*midStrength/5:0;
    for(const {spin,energyMaterial} of this.helices) {
      spin.updateWorldMatrix(true,false);
      energyMaterial.uniforms.uHelixInverse.value.copy(spin.matrixWorld).invert();
      energyMaterial.uniforms.uDnaEnergy.value=dnaEnergy;
    }
    const high=Number.isFinite(audio?.high)?THREE.MathUtils.clamp(audio.high,0,1):0;
    const highStrength=Number.isFinite(settings?.highStrength)?THREE.MathUtils.clamp(settings.highStrength,0,5):0;
    this.sparkles.update(t,settings?.enabled===true?Math.pow(high,.35)*highStrength/5:0);
  }

  dispose() {
    if(this.disposed)return;
    this.disposed=true;
    this.sparkles.dispose();
    this.group.removeFromParent();
    for(const geometry of this.geometries)geometry.dispose();
    for(const material of this.materials)material.dispose();
    this.group.clear();
  }
}
