import * as THREE from "three";
import { EARTH_NIGHT_SKY_SETTINGS, sanitizeEarthNightSkySetting, EARTH_AUDIO_REACTIVITY_DEFAULTS,
  EARTH_AUDIO_RENDER_LIMITS, sanitizeEarthAudioStrength } from "../config/EarthNightSkyConfig.js";

// Adapted techniques from references/NightSky3D (1).js: galactic latitude,
// spectral colors, RA/Dec landmarks and asynchronous GPU scintillation.
// One fixed-radius sky, deterministic bounded populations, no external assets,
// diffraction spikes, depth layers or per-frame particle uploads.
export const EARTH_SKY_POPULATIONS = Object.freeze({ field: 3600, band: 3000, haze: 700 });
const RADIUS = 50, TAU = Math.PI * 2;
const AUDIO_CHANNELS = ["bass", "mid", "high"];
// The existing analyser averages 16 / 48 / 64 bins. Quiet-tone measurements
// showed much smaller mid/high values; calibrate at this receiver, not in FFT.
// Like Space's power-shaped energy, lift quiet bands without flattening music
// peaks against an early saturating knee. Wider bands need more low-level lift.
const AUDIO_RESPONSE_POWER = { bass:0.6, mid:0.45, high:0.4 };
// Exact historical aura maximum, including its first-frame kick decay.
const BLOB_PULSE_MAX = 0.18 + 0.12 + 0.18*0.88;
const normalizedBlobPulse = pulse => THREE.MathUtils.clamp(pulse/BLOB_PULSE_MAX,0,1);
const debugExcursion = (value, limit) => limit*(1-Math.exp(-value/limit));
// Preserve brightness variation at strong input/gain instead of hard-clipping
// every bass peak to one value. This never exceeds the old linear excursion.
const milkyWayExcursion = (value, headroom) => headroom*value/(headroom+value);
const SPECTRAL = [0xd9e5ff, 0xe5edff, 0xf5f5f2, 0xfff2dd, 0xffe3bf, 0xf4c8a6];
// A restrained subset of the reference's celestial landmarks, in degrees.
const NAMED_STARS = [
  ["Sirius",101.29,-16.72,0,3.8], ["Canopus",95.99,-52.70,2,3],
  ["Arcturus",213.92,19.18,4,3.2], ["Vega",279.23,38.78,1,3.1],
  ["Capella",79.17,45.99,3,2.9], ["Altair",297.70,8.87,1,2.7],
  ["Deneb",310.36,45.28,1,2.6], ["Rigel",78.63,-8.20,0,3.2],
  ["Betelgeuse",88.79,7.41,5,3.3], ["Bellatrix",81.28,6.35,0,2.4],
  ["Mintaka",83,-.30,0,2], ["Alnilam",84.05,-1.20,0,2.1],
  ["Alnitak",85.19,-1.94,0,2.1], ["Saiph",86.94,-9.67,0,2.2],
  ["Antares",247.35,-26.43,5,3.1], ["Dubhe",165.93,61.75,3,2.5],
  ["Merak",165.46,56.38,1,2.2], ["Phecda",178.46,53.69,1,2.2],
  ["Megrez",183.86,57.03,1,1.9], ["Alioth",193.51,55.96,1,2.5],
  ["Mizar",200.98,54.92,1,2.3], ["Alkaid",206.89,49.31,0,2.3],
];
function equatorial(ra, dec) {
  const a = THREE.MathUtils.degToRad(ra), d = THREE.MathUtils.degToRad(dec);
  return new THREE.Vector3(Math.cos(d)*Math.cos(a), Math.sin(d), Math.cos(d)*Math.sin(a));
}
const POLE = equatorial(192.85,27.13);
const CENTER = equatorial(266.40,-28.94);
CENTER.addScaledVector(POLE,-CENTER.dot(POLE)).normalize();
const TANGENT = new THREE.Vector3().crossVectors(POLE,CENTER).normalize();
function galactic(longitude, latitude) {
  return CENTER.clone().multiplyScalar(Math.cos(latitude)*Math.cos(longitude))
    .addScaledVector(TANGENT,Math.cos(latitude)*Math.sin(longitude)).addScaledVector(POLE,Math.sin(latitude));
}
const VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uMilkyWayBrightness;
  uniform float uTwinkleStrength;
  uniform float uStarIntensity;
  uniform float uStarColourStrength;
  uniform float uAudioDebugHigh;
  attribute float aSize;
  attribute float aBrightness;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aBand;
  attribute float aHaze;
  varying vec3 vColor;
  varying float vColourMix;
  varying float vAlpha;
  varying float vHaze;
  void main() {
    float wave = .7*sin(uTime*aSpeed+aPhase) + .3*sin(uTime*aSpeed*1.71+aPhase*2.3);
    float twinkle = 1.0 + uTwinkleStrength*wave*(1.0-aHaze);
    if (uAudioDebugHigh > 0.0) {
      float debugWave = .7*sin(uTime*9.0+aPhase) + .3*sin(uTime*15.0+aPhase*2.3);
      twinkle = max(.05,twinkle+uAudioDebugHigh*debugWave*(1.0-aHaze));
    }
    vColor = color;
    // Stable per-star palette: white dominates; no time-driven hue changes.
    // Recover the GUI blend from its audio-gated uniform. Quiet music must not
    // dilute maximum colour back towards white; OFF/silence still give zero.
    float colourDrive = min(1.0,max(0.0,(uStarIntensity-1.0)/12.0+uAudioDebugHigh/4.0));
    vColourMix = clamp(uStarColourStrength/max(colourDrive,.0001),0.0,1.0)*(1.0-aHaze);
    float hue = fract(aPhase*17.17);
    vec3 tint = hue < .20 ? vec3(.002,.035,1.0)
      : hue < .35 ? vec3(.002,.65,1.0)
      : hue < .50 ? vec3(.32,.002,1.0)
      : hue < .60 ? vec3(1.0,.45,.002) : vec3(1.0);
    vColor = mix(color,tint,vColourMix);
    vAlpha = aBrightness*mix(1.0,uMilkyWayBrightness,aBand)*twinkle;
    // Mid energy brightens existing stars; broad haze remains bass-driven.
    vAlpha *= mix(uStarIntensity,1.0,aHaze);
    vHaze = aHaze;
    gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);
    // Let brighter stars occupy visible pixels instead of only whitening an
    // already tiny core. Haze and the manual (intensity 1) footprint stay fixed.
    gl_PointSize = aSize*uPixelRatio*mix(sqrt(uStarIntensity),1.0,aHaze);
  }
`;
const FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vColourMix;
  varying float vAlpha;
  varying float vHaze;
  void main() {
    vec2 p = gl_PointCoord*2.0-1.0;
    float r2 = dot(p,p);
    if (r2>1.0) discard;
    float profile = max(0.0,exp(-r2*mix(3.5,5.0,vHaze))-exp(-mix(3.5,5.0,vHaze)));
    // Treat brightness as linear emitted light before output color conversion.
    // Profile remains coverage; additive blending accumulates the soft band.
    gl_FragColor = vec4(vColor * vAlpha, profile);
    #include <colorspace_fragment>
    // Preserve channel ratios when bright additive sparkles reach display
    // white. At zero colour strength the original output is exactly retained.
    float peak = max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b));
    gl_FragColor.rgb = mix(gl_FragColor.rgb,gl_FragColor.rgb/max(1.0,peak),vColourMix);
  }
`;

export class EarthNightSky {
  constructor(settings = EARTH_NIGHT_SKY_SETTINGS) {
    this.settings = settings;
    this.audioEnvelope = { bass:0, mid:0, high:0 };
    this.audioSettings = EARTH_AUDIO_REACTIVITY_DEFAULTS;
    this.lastAudioTime = null;
    this.milkyWayKickDecay = 0;
    this.milkyWayPulse = 0;
    this.milkyWayHasSignal = false;
    this.audioDebug = false;
    this.debugFrameAllowed = true;
    this.debugPulseAge = Infinity;
    this.milkyWayRenderTest = false;
    this.blobDrivenMilkyWay = false;
    this.blobPulseModulation = 0;
    this.blobDrivenBrightness = 0;
    this.milkyWayGPUValue = null;
    this.lastMilkyWayProbe = -Infinity;
    this.group = new THREE.Group(); this.group.name = "EarthNightSky";
    this.uniforms = { uTime:{value:0}, uPixelRatio:{value:1},
      uMilkyWayBrightness:{value:0.45}, uTwinkleStrength:{value:0.08}, uStarIntensity:{value:1},
      uAudioDebugHigh:{value:0}, uStarColourStrength:{value:0} };
    this.material = new THREE.ShaderMaterial({ uniforms:this.uniforms, vertexShader:VERTEX, fragmentShader:FRAGMENT,
      vertexColors:true, transparent:true, blending:THREE.AdditiveBlending, depthTest:false, depthWrite:false, toneMapped:false });
    let seed = 145981;
    const random = () => ((seed=(1664525*seed+1013904223)>>>0)/4294967296);
    const gaussian = () => Math.sqrt(-2*Math.log(Math.max(1e-7,random())))*Math.cos(TAU*random());
    const palette = SPECTRAL.map(hex => new THREE.Color(hex));
    this.populations = [];
    const build = (kind, count, named = false) => {
      const data = { position:[], color:[], aSize:[], aBrightness:[], aPhase:[], aSpeed:[], aBand:[], aHaze:[] };
      for (let i=0;i<count;i++) {
        const haze = kind === "haze", band = kind === "band" || haze;
        let direction, spectral, size, brightness;
        if (named) {
          const [,ra,dec,tint,s] = NAMED_STARS[i]; direction=equatorial(ra,dec); spectral=palette[tint];size=s;brightness=.85;
        } else {
          if (band) {
            const longitude = random()*TAU;
            const latitude = THREE.MathUtils.clamp(gaussian() * (haze ? 0.13 : 0.075),-.45,.45);
            direction = galactic(longitude,latitude);
            // Broad, modest core variation and a faint uneven dust lane.
            const core = Math.exp(-Math.pow(Math.min(longitude,TAU-longitude)/.8,2));
            const dust = 1-.3*Math.exp(-Math.pow(latitude/.025,2))*(.5+.5*Math.sin(longitude*3+.7));
            brightness = (haze ? 0.035 : 0.6)*(0.65+.35*core)*dust;
          } else {
            const y=1-2*random(),a=random()*TAU,r=Math.sqrt(1-y*y);
            direction=new THREE.Vector3(r*Math.cos(a),y,r*Math.sin(a));brightness=.35+random()*.3;
          }
          const tint=random();
          spectral=palette[tint<.12?0:tint<.3?1:tint<.65?2:tint<.85?3:tint<.97?4:5];
          // With only hundreds of haze points, reference-sized pinpricks cannot
          // form a continuous band. Broaden their footprint, not their count.
          size = haze ? 100 + random() * 60 : band ? 1.25 + random() * 0.65 : 0.9 + random() * 0.9;
        }
        data.position.push(...direction.multiplyScalar(RADIUS).toArray());
        data.color.push(spectral.r,spectral.g,spectral.b);
        data.aSize.push(size);data.aBrightness.push(brightness);data.aPhase.push(random()*TAU);data.aSpeed.push(.45+random()*.65);
        data.aBand.push(band?1:0);data.aHaze.push(haze?1:0);
      }
      const geometry=new THREE.BufferGeometry();
      for (const [name,values] of Object.entries(data)) geometry.setAttribute(name,new THREE.Float32BufferAttribute(values,name==="position"||name==="color"?3:1));
      const points=new THREE.Points(geometry,this.material);points.name="Earth sky "+kind;
      if(kind==="haze") {
        // Temporary probe of the actual visible-screen draw, not a second sky.
        points.onAfterRender=renderer => {
          if((!this.milkyWayRenderTest&&!this.audioDebug&&!this.blobDrivenMilkyWay) || renderer.getRenderTarget()!==null)return;
          const now=performance.now();
          if(now-this.lastMilkyWayProbe<250)return;
          this.lastMilkyWayProbe=now;
          const gl=renderer.getContext(),program=gl.getParameter(gl.CURRENT_PROGRAM);
          const location=gl.getUniformLocation(program,"uMilkyWayBrightness");
          this.milkyWayGPUValue=location?gl.getUniform(program,location):null;
          this.milkyWayDrawMaterial=points.material.id;
        };
      }
      this.group.add(points);
      if(!named)this.populations.push({geometry,count});
    };
    for(const [kind,count] of Object.entries(EARTH_SKY_POPULATIONS))build(kind,count);
    build("named",NAMED_STARS.length,true);
    const landmarks=new Map(NAMED_STARS.map(([name,ra,dec])=>[name,equatorial(ra,dec).multiplyScalar(RADIUS)]));
    const pairs=[["Dubhe","Merak"],["Merak","Phecda"],["Phecda","Megrez"],["Megrez","Dubhe"],
      ["Megrez","Alioth"],["Alioth","Mizar"],["Mizar","Alkaid"],["Betelgeuse","Bellatrix"],
      ["Bellatrix","Mintaka"],["Betelgeuse","Alnitak"],["Mintaka","Alnilam"],["Alnilam","Alnitak"],
      ["Mintaka","Rigel"],["Alnitak","Saiph"]];
    const lineGeometry=new THREE.BufferGeometry().setFromPoints(pairs.flatMap(pair=>pair.map(name=>landmarks.get(name))));
    const lineMaterial=new THREE.LineBasicMaterial({color:0x71829c,opacity:.018,transparent:true,depthTest:false,depthWrite:false,toneMapped:false});
    this.lines=new THREE.LineSegments(lineGeometry,lineMaterial);this.lines.name="Faint celestial guides";this.group.add(this.lines);
    this.update(0,1);
  }

  // Once per App frame, using the existing AudioManager sample. Render passes
  // only read these envelopes, so two sky passes cannot double the response.
  updateAudio(inputs, time, enabled = true, settings = EARTH_AUDIO_REACTIVITY_DEFAULTS) {
    if(this.disposed || !Number.isFinite(time))return;
    this.audioSettings=settings;
    this.audioTraceInput=inputs;
    this.audioTraceEnabled=enabled&&settings.enabled===true;
    const delta=this.lastAudioTime===null?0:THREE.MathUtils.clamp(time-this.lastAudioTime,0,0.1);
    this.lastAudioTime=time;
    // Independent copy of the proven historical Blob pulse math, using this
    // frame's original bands/kick. No geometry, gain shaping or extra envelope.
    if(enabled&&inputs) {
      const unit=value => Number.isFinite(value)?THREE.MathUtils.clamp(value,0,1):0;
      if(inputs.kick)this.milkyWayKickDecay=1;
      this.milkyWayKickDecay*=0.88;
      this.milkyWayPulse=0.18*unit(inputs.bass)+0.12*unit(inputs.energy)+0.18*this.milkyWayKickDecay;
      // Keep the historical pulse exact, including its release tail. Retain
      // the existing silence cutoff only for restoring the manual baseline.
      this.milkyWayHasSignal=unit(inputs.bass)>0||unit(inputs.energy)>0||this.milkyWayKickDecay>=0.0001;
    } else {
      this.milkyWayKickDecay=0;
      this.milkyWayPulse=0;
      this.milkyWayHasSignal=false;
    }
    this.debugFrameAllowed=enabled;
    if(!this.audioDebug || !enabled)this.debugPulseAge=Infinity;
    else if(Number.isFinite(this.debugPulseAge))this.debugPulseAge+=delta;
    for(const channel of AUDIO_CHANNELS) {
      const sample=inputs?.[channel];
      const input=this.audioTraceEnabled&&Number.isFinite(sample)?THREE.MathUtils.clamp(sample,0,1):0;
      const target=Math.pow(input,AUDIO_RESPONSE_POWER[channel]);
      const current=this.audioEnvelope[channel];
      const response=target>current?(channel==="high"?0.02:0.035):(channel==="high"?0.12:0.18);
      const next=current+(target-current)*(1-Math.exp(-delta/response));
      this.audioEnvelope[channel]=target===0&&next<0.0001?0:next;
    }
  }

  setAudioDebug(enabled) {
    if(this.audioDebug===(enabled===true))return;
    this.audioDebug=enabled===true;
    this.debugPulseAge=Infinity;
    this.milkyWayGPUValue=null;
    this.lastMilkyWayProbe=-Infinity;
    this.uniforms.uAudioDebugHigh.value=0;
  }

  setMilkyWayRenderTest(enabled) {
    if(this.milkyWayRenderTest===(enabled===true))return;
    this.milkyWayRenderTest=enabled===true;
    this.milkyWayGPUValue=null;
    this.lastMilkyWayProbe=-Infinity;
  }

  setBlobDrivenMilkyWay(enabled, modulation = 0) {
    if(this.blobDrivenMilkyWay!==(enabled===true)) {
      this.milkyWayGPUValue=null;
      this.lastMilkyWayProbe=-Infinity;
    }
    this.blobDrivenMilkyWay=enabled===true;
    this.blobPulseModulation=Number.isFinite(modulation)?modulation:0;
    // Historical pulse delta = .18*bass + .12*energy + .18*kickDecay.
    // Its normalized maximum is .18 + .12 + .18*.88 = .4584. Linear remap
    // only: no extra envelope, soft knee, manual gain or baseline is applied.
    this.blobDrivenBrightness=normalizedBlobPulse(this.blobPulseModulation)*EARTH_AUDIO_RENDER_LIMITS.milkyWayBrightness;
  }

  // Four-second BASS -> MID -> HIGH sweep, independent of source, Enabled and
  // individual gains. The normal audio envelopes are never injected or reset.
  testAudioPulse() {
    if(this.disposed || !this.audioDebug)return false;
    this.debugPulseAge=0;
    return true;
  }

  debugPulse(channel) {
    const start=channel==="bass"?0:channel==="mid"?1:2;
    const duration=channel==="high"?2:1;
    const phase=(this.debugPulseAge-start)/duration;
    return phase>0&&phase<1?Math.sin(phase*Math.PI):0;
  }

  update(time, pixelRatio = 1) {
    if(this.disposed)return;
    this.uniforms.uTime.value=Number.isFinite(time)?Math.max(0,time):0;
    this.uniforms.uPixelRatio.value=Number.isFinite(pixelRatio)?THREE.MathUtils.clamp(pixelRatio,1,2):1;
    // GUI settings are read-only baselines; only derived uniforms are modulated.
    const active=this.audioSettings.enabled===true&&this.debugFrameAllowed;
    const mid=active?this.audioEnvelope.mid*sanitizeEarthAudioStrength(this.audioSettings.midStrength):0;
    const high=active?this.audioEnvelope.high*sanitizeEarthAudioStrength(this.audioSettings.highStrength):0;
    this.uniforms.uStarColourStrength.value=sanitizeEarthNightSkySetting("starColourStrength",this.settings.starColourStrength)
      *Math.min(1,(mid+high)/5);
    const milkyWayBase=sanitizeEarthNightSkySetting("milkyWayBrightness",this.settings.milkyWayBrightness);
    // Artistic calibration: deepen the rhythmic troughs while retaining the
    // existing peak ceiling. Squaring introduces no hard-clipped plateau.
    const bassStrength=sanitizeEarthAudioStrength(this.audioSettings.bassStrength);
    const bassPulse=normalizedBlobPulse(this.milkyWayPulse);
    this.productionMilkyWayTarget=bassPulse*bassPulse*EARTH_AUDIO_RENDER_LIMITS.milkyWayBrightness;
    const bassMix=active&&this.milkyWayHasSignal?bassStrength/5:0;
    this.uniforms.uMilkyWayBrightness.value=bassMix===1?this.productionMilkyWayTarget
      :THREE.MathUtils.lerp(milkyWayBase,this.productionMilkyWayTarget,bassMix);
    // Keep the isolated Audio Debug response unchanged.
    const pulseAmount=active
      ?normalizedBlobPulse(this.milkyWayPulse)*bassStrength/5:0;
    // Keep manual twinkle as the slow baseline. Reuse the existing rapid
    // 9/15-radian scintillation for audio, with its positive-light floor.
    const twinkleBase=sanitizeEarthNightSkySetting("twinkleStrength",this.settings.twinkleStrength);
    this.uniforms.uTwinkleStrength.value=twinkleBase;
    this.uniforms.uStarIntensity.value=1+12*mid/5;
    this.uniforms.uAudioDebugHigh.value=4*high/5;
    if(this.audioDebug && this.debugFrameAllowed) {
      // Local-only 20x excursion, capped at finite diagnostic ceilings. Faster
      // high-band scintillation is additionally floored positive in the shader.
      const base=sanitizeEarthNightSkySetting("milkyWayBrightness",this.settings.milkyWayBrightness);
      // Soft ceilings preserve changing music levels instead of pinning every
      // moderate input to the same hard-clipped diagnostic maximum.
      this.uniforms.uMilkyWayBrightness.value=base+milkyWayExcursion(
        (EARTH_AUDIO_RENDER_LIMITS.milkyWayBrightness-base)*pulseAmount*20+7.5*this.debugPulse("bass"),8-base);
      this.uniforms.uStarIntensity.value=1+debugExcursion(3*mid*20+15*this.debugPulse("mid"),15);
      this.uniforms.uAudioDebugHigh.value=debugExcursion(0.8*high*19+.95*this.debugPulse("high"),.95);
    }
    // Both manual baseline and bass already feed this material's same uniform.
    // Override LAST so neither audio/debug nor the second render pass can undo
    // the independent zero/high test. Switching OFF restores the normal path.
    if(this.blobDrivenMilkyWay && this.debugFrameAllowed) {
      this.uniforms.uMilkyWayBrightness.value=this.blobDrivenBrightness;
    }
    this.milkyWayRequestedBrightness=this.uniforms.uMilkyWayBrightness.value;
    if(this.milkyWayRenderTest && this.debugFrameAllowed) {
      this.uniforms.uMilkyWayBrightness.value=Math.floor(this.uniforms.uTime.value)%2===0?0:4;
    }
    const density=sanitizeEarthNightSkySetting("starDensity",this.settings.starDensity);
    if(density!==this.density) {
      for(const {geometry,count} of this.populations)geometry.setDrawRange(0,Math.floor(count*density/1.5));
      this.density=density;
    }
  }

  dispose() {
    if(this.disposed)return;
    this.disposed=true;
    this.group.removeFromParent();
    this.group.children.forEach(child=>child.geometry.dispose());
    this.material.dispose();this.lines.material.dispose();
    this.group.clear();
  }
}
