import * as THREE from "three";
import { DevelopmentTheme } from "./DevelopmentTheme.js";
import { SphericalTravellerFlight } from "../systems/SphericalTravellerFlight.js";
import { CradlePrototype } from "../systems/CradlePrototype.js";
import { BlobAuraReferenceA12 } from "../systems/dev/BlobAuraReferenceA12.js";
import { HumanSynapses } from "../systems/HumanSynapses.js";
import { HumanGalleryInteraction } from "../interactions/HumanGalleryInteraction.js";
import { CradleVitruvianGateway } from "../systems/CradleVitruvianGateway.js";

// Theme-owned session values; existing root G Save/Load serializes these controls.
const CRADLE_AUDIO_SETTINGS={enabled:true,bassStrength:5,midStrength:5,highStrength:5};

const HUMAN_FLIGHT = {
  travelLimit: 16,
  maxSpeed: 2,
  orbitAngularSensitivity: 0.001,
  orbitElevationSensitivity: 0.001,
  travelAcceleration: 7, // Planetary acceleration response; geometry stays theme-owned.
  travelBraking: 11,
  thrustSensitivity: 2 * (0.08 / 12), // Same fraction of maxSpeed per pixel as Planetary.
  strafeSensitivity: 2 * (0.08 / 12),
  deadZone: 3,
  stopEpsilon: 0.01,
};

// Theme-owned schema and unsaved session values. Defaults come from this theme's
// existing flight instance, before any saved or runtime tuning is applied.
const HUMAN_FLIGHT_GUI = {
  id: "human",
  title: "Human Flight Control",
  storageKey: "fibonacci-flight-v1-human",
  runtime: null,
  controls: [
    ["rmbMaxSpeed", "Flight speed (units/s)", 0.35, 6, 0.05],
    ["rmbAcceleration", "Acceleration response (1/s)", 0.5, 12, 0.1],
    ["rmbBraking", "Damping / braking (1/s)", 0.5, 25, 0.1],
    ["orbitAngularSensitivity", "X orbit sensitivity (rad/px)", 0.0002, 0.003, 0.0001],
    ["orbitElevationSensitivity", "Y orbit sensitivity (rad/px)", 0.0002, 0.003, 0.0001],
    ["rmbStrafeSensitivity", "X strafe sensitivity (units/s/px)", 0.005, 0.1, 0.001],
    ["rmbThrustSensitivity", "Z thrust sensitivity (units/s/px)", 0.005, 0.1, 0.001],
  ],
};

export class HumanTheme extends DevelopmentTheme {
  getFlightGUIConfig() { return HUMAN_FLIGHT_GUI; }

  initializeFlightControls(context) {
    super.initializeFlightControls(context);
    this.galleryInteraction?.dispose();
    this.galleryInteraction=new HumanGalleryInteraction(this,context.cameraDirector,this.cradleAudioFolder?.parent);
    this.vitruvianGateway.onSelect = gateway => {
      if(context.journeyDirector.isActive() || context.cameraDirector.isInJourney()
        || this.galleryInteraction?.opened || this.transitSystem?.active
        || context.cameraDirector.mode !== "explore") return false;
      return context.beginGatewayJourney(gateway);
    };
    if(import.meta.env.DEV) {
      this.referenceContext=context;
      this.blobAuraReference?.syncVisibility();
    }
  }

  constructor(container, gui) {
    super(container, {
      name: "HumanTheme",
      label: "5 - HUMAN",
      color: 0xff8a4c,
    });
    this.flight = new SphericalTravellerFlight({
      orbitCenter: this.group.getWorldPosition(new THREE.Vector3()),
      ...HUMAN_FLIGHT,
    });
    // Retain the development placeholder systems; only their presentation is
    // hidden while Cradle supplies Theme 05's visual foundation.
    this.identifier.visible=false;
    this.transporter.visible=false;
    this.transporterRing.visible=false;
    this.cradle=new CradlePrototype(this.group);
    this.synapses=new HumanSynapses(this.cradle);
    this.vitruvianGateway = new CradleVitruvianGateway(this.group);
    this.cradleAudioSettings=CRADLE_AUDIO_SETTINGS;
    if(gui) {
      this.cradleAudioFolder=gui.addFolder("Cradle Audio Reactivity");
      this.cradleAudioFolder.add(this.cradleAudioSettings,"enabled").name("Enabled").listen();
      this.cradleAudioFolder.add(this.cradleAudioSettings,"bassStrength",0,5,.05)
        .name("Bass Strength").listen().onChange(value=>{
          this.cradleAudioSettings.bassStrength=Number.isFinite(value)?THREE.MathUtils.clamp(value,0,5):0;
        });
      this.cradleAudioFolder.add(this.cradleAudioSettings,"midStrength",0,5,.05)
        .name("Mid Strength").listen().onChange(value=>{
          this.cradleAudioSettings.midStrength=Number.isFinite(value)?THREE.MathUtils.clamp(value,0,5):0;
        });
      this.cradleAudioFolder.add(this.cradleAudioSettings,"highStrength",0,5,.05)
        .name("High Strength").listen().onChange(value=>{
          this.cradleAudioSettings.highStrength=Number.isFinite(value)?THREE.MathUtils.clamp(value,0,5):0;
        });
    }
    this.lastCradleTime=null;
    if(import.meta.env.DEV) {
      // Same adapter, preset and original sample as Themes 03/04. Context is
      // available on direct entry and Journey arrival without changing either.
      this.blobAuraReference=new BlobAuraReferenceA12(this.group,
        () => this.referenceContext?.cameraDirector.mode==="explore"
          && !this.referenceContext.journeyDirector.isActive()
          && !this.referenceContext.cameraDirector.isInJourney()
          && !this.transitSystem?.active);
      this.blobAuraReference.group.position.set(-2.9,2.3,-1);
      this.blobAuraReference.group.scale.setScalar(.22);
      if(gui) {
        const reference=this.blobAuraReference;
        const visibility={
          get referenceBlob(){return reference.enabled;},
          set referenceBlob(value){reference.enabled=value;reference.syncVisibility();},
        };
        this.audioReferenceFolder=gui.addFolder("Cradle Audio Reference");
        this.audioReferenceFolder.add(visibility,"referenceBlob").name("Reference Blob").listen();
      }
    }
  }

  update(state) {
    super.update(state);
    this.galleryInteraction?.update();
    if(!Number.isFinite(state.time))return;
    const delta=this.lastCradleTime===null?0:state.time-this.lastCradleTime;
    this.lastCradleTime=state.time;
    this.vitruvianGateway.update(delta);
    this.vitruvianGateway.group.visible = !this.galleryInteraction?.opened;
    // Same departure attachment as Theme 04. TransitSystem owns the effect;
    // the existing camera director remains the sole cinematic camera owner.
    if(this.journeyDirector?.getJourney()?.id === "human-molecular" && this.transitSystem?.isActive()) {
      const wormhole = this.transitSystem.getObject();
      if(wormhole && !wormhole.parent) {
        const crossing = this.vitruvianGateway.gateway.crossing;
        wormhole.position.copy(crossing.direction).multiplyScalar(-crossing.transitDistance);
        this.vitruvianGateway.group.add(wormhole);
      }
    }
    const context=this.flightControls?.context;
    const audioAllowed=context?.cameraDirector.mode==="explore"
      && !context.journeyDirector.isActive() && !context.cameraDirector.isInJourney();
    this.cradle.update(delta,audioAllowed?state.audio:undefined,this.cradleAudioSettings);
    if(import.meta.env.DEV)this.blobAuraReference?.update(state.audio,state.time);
  }

  getEnvironment() {
    this.vitruvianGateway.group.visible = !this.galleryInteraction?.opened;
    if(import.meta.env.DEV)this.blobAuraReference?.syncVisibility();
    return {...super.getEnvironment(),world:false,stage:false};
  }

  destroy() {
    this.galleryInteraction?.dispose();
    this.vitruvianGateway.dispose();
    this.synapses.dispose();
    this.cradleAudioFolder?.destroy();
    if(import.meta.env.DEV) {
      this.blobAuraReference?.destroy();
      this.audioReferenceFolder?.destroy();
    }
    this.cradle.dispose();
    super.destroy();
  }
}
