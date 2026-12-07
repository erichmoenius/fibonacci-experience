import * as THREE from "three";
import { EARTH_NIGHT_SKY_SETTINGS, EARTH_NIGHT_SKY_LIMITS, sanitizeEarthNightSkySetting,
  EARTH_AUDIO_REACTIVITY_SETTINGS, sanitizeEarthAudioStrength } from "../config/EarthNightSkyConfig.js";
import { BaseTheme } from "./BaseTheme.js";
import { EarthGlobe } from "../systems/EarthGlobe.js";
import { EarthSatellites, EARTH_WORLD_RADIUS } from "../systems/EarthSatellites.js";
import { EarthGalleryInteraction } from "../interactions/EarthGalleryInteraction.js";
import { EarthTravellerFlight } from "../systems/EarthTravellerFlight.js";
import { BlobAuraReferenceA12 } from "../systems/dev/BlobAuraReferenceA12.js";
import { EarthCradleGateway } from "../systems/EarthCradleGateway.js";

const ENVIRONMENT_FLIGHT = {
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
const ENVIRONMENT_FLIGHT_GUI = {
  id: "environment",
  title: "EARTH Flight Control",
  storageKey: "fibonacci-flight-v1-environment",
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

export class EnvironmentTheme extends BaseTheme {
  getFlightGUIConfig() { return ENVIRONMENT_FLIGHT_GUI; }

  initializeFlightControls(context) {
    super.initializeFlightControls(context);
    this.galleryInteraction?.dispose();
    this.galleryInteraction = new EarthGalleryInteraction(this, context.cameraDirector);
    this.cradleGateway.onSelect = gateway => {
      if(context.journeyDirector.isActive()||this.galleryInteraction?.opened
        ||context.cameraDirector.mode!=="explore")return false;
      return context.beginGatewayJourney(gateway);
    };
    this.flight.bindWheel(context.cameraDirector, () => Boolean(this.galleryInteraction?.opened));
  }

  constructor(container, gui) {
    super(container, gui);
    this.displayName = "EARTH";
    this.earth = new EarthGlobe(container);
    this.satellites = new EarthSatellites(container);
    this.cradleGateway = new EarthCradleGateway(container);
    // Same DEV-only reference, preset and audio mappings as Theme 03. Only the
    // parent placement/scale differs; Blob internals and its update stay intact.
    if (import.meta.env.DEV) {
      this.blobAuraReference = new BlobAuraReferenceA12(container,
        () => this.journeyDirector?.cameraDirector?.mode === "explore"
          && !this.journeyDirector?.isActive() && !this.transitSystem?.active
          && !this.galleryInteraction?.opened);
      this.blobAuraReference.group.position.set(-4.2, 1.35, 0);
      this.blobAuraReference.group.scale.setScalar(0.5);
    }
    this.group = this.earth.group;
    this.nightSkySettings = EARTH_NIGHT_SKY_SETTINGS;
    this.earthAudioSettings = EARTH_AUDIO_REACTIVITY_SETTINGS;
    // This folder belongs only to Theme 4 in the existing G Visual Lab.
    // Root G Save/Load already uses hero-core-gui-environment; F is independent.
    if (gui) {
      this.visualFolder = gui.addFolder("Earth");
      this.visualFolder.add(this.earth, "surfaceDetail", {
        "Standard (4K)": "standard", "High (8K)": "high",
      }).name("Earth surface detail").listen().onChange((value) => {
        void this.earth.setSurfaceDetail(value);
      });
      const earth = this.earth;
      // G Load must not restore stale diagnostic text over an in-flight request.
      const diagnostics = { get status() { return earth.detailStatus; }, set status(value) {} };
      this.visualFolder.add(diagnostics, "status").name("Surface status").listen().disable();
    }
    if (gui) {
      this.nightSkyFolder = gui.addFolder("Earth Night Sky");
      for (const [property, label] of [["milkyWayBrightness", "Milky Way Brightness"],
        ["starDensity", "Star Density"], ["twinkleStrength", "Twinkle Strength"]]) {
        const [min,max] = EARTH_NIGHT_SKY_LIMITS[property];
        this.nightSkyFolder.add(this.nightSkySettings, property, min, max, 0.01).name(label).onChange(value => {
          this.nightSkySettings[property] = sanitizeEarthNightSkySetting(property,value);
        });
      }
    }
    if (gui) {
      this.earthAudioFolder = gui.addFolder("Earth Audio Reactivity");
      if (this.blobAuraReference) {
        const reference = this.blobAuraReference;
        const visibility = {
          get referenceBlob() { return reference.enabled; },
          set referenceBlob(value) { reference.enabled=value; reference.syncVisibility(); },
        };
        this.earthAudioFolder.add(visibility, "referenceBlob").name("Reference Blob").listen();
      }
      this.earthAudioFolder.add(this.earthAudioSettings, "enabled").name("Enabled").listen();
      this.earthAudioFolder.add(this.nightSkySettings, "starColourStrength", 0, 1, 0.01)
        .name("Star Colour Strength").listen().onChange(value => {
          this.nightSkySettings.starColourStrength = sanitizeEarthNightSkySetting("starColourStrength",value);
        });
      for (const [property, label] of [["bassStrength", "Bass Strength"],
        ["midStrength", "Mid Strength"], ["highStrength", "High Strength"]]) {
        this.earthAudioFolder.add(this.earthAudioSettings, property, 0, 5, 0.05).name(label).listen().onChange(value => {
          this.earthAudioSettings[property] = sanitizeEarthAudioStrength(value);
        });
      }
      const theme = this;
      const diagnostics = {
        get input() {
          return ["bass", "mid", "high"].map(key => (theme.nightSkyAudio?.audioTraceInput?.[key] ?? 0).toFixed(3)).join(" / ");
        },
        set input(_value) {},
        get status() {
          return !theme.earthAudioSettings.enabled ? "Disabled" : theme.nightSkyAudio?.audioInputStatus ?? "Waiting for sky";
        },
        set status(_value) {},
      };
      this.earthAudioFolder.add(diagnostics, "input").name("Input B/M/H").listen().disable();
      this.earthAudioFolder.add(diagnostics, "status").name("Audio status").listen().disable();
      // Temporary diagnostic state is separate from the normal audio settings.
      this.earthAudioDebug = { audioDebug:false, milkyWayRenderTest:false, blobDrivenMilkyWay:false, testPulse:() => {
        debugToggle.setValue(true);
        this.nightSkyAudio?.testAudioPulse();
      } };
      const debugRows = [];
      const debugToggle = this.earthAudioFolder.add(this.earthAudioDebug, "audioDebug").name("Audio Debug").listen().onChange(value => {
        this.nightSkyAudio?.setAudioDebug(value);
        debugRows.forEach(controller => value ? controller.show() : controller.hide());
      });
      this.earthAudioFolder.add(this.earthAudioDebug, "testPulse").name("Test Pulse");
      this.earthAudioFolder.add(this.earthAudioDebug, "milkyWayRenderTest").name("Milky Way 0/High Test").listen().onChange(value => {
        this.nightSkyAudio?.setMilkyWayRenderTest(value);
      });
      if (import.meta.env.DEV && this.blobAuraReference) {
        this.earthAudioFolder.add(this.earthAudioDebug, "blobDrivenMilkyWay").name("Blob Driven Milky Way").listen().onChange(value => {
          this.nightSkyAudio?.setBlobDrivenMilkyWay(value, this.referenceBlobPulse ?? 0);
        });
        const blobReadouts = {
          get pulse() { return (theme.referenceBlobPulse ?? 0).toFixed(5); },
          set pulse(_value) {},
          get brightness() { return (theme.nightSkyAudio?.blobDrivenBrightness ?? 0).toFixed(3); },
          set brightness(_value) {},
        };
        this.earthAudioFolder.add(blobReadouts, "pulse").name("Blob pulse delta").listen().disable();
        this.earthAudioFolder.add(blobReadouts, "brightness").name("Blob MW target").listen().disable();
      }
      const renderReadouts = {
        get requested() { return (theme.nightSkyAudio?.milkyWayRequestedBrightness ?? 0).toFixed(3); },
        set requested(_value) {},
        get gpu() {
          const sky=theme.nightSkyAudio;
          return sky&&(sky.milkyWayRenderTest||sky.audioDebug||sky.blobDrivenMilkyWay) ? sky.milkyWayGPUValue===null?"Waiting for screen draw"
            : `${sky.milkyWayGPUValue.toFixed(2)} / material ${sky.milkyWayDrawMaterial}` : "Enable Audio Debug / test";
        },
        set gpu(_value) {},
      };
      this.earthAudioFolder.add(renderReadouts, "requested").name("MW requested").listen().disable();
      this.earthAudioFolder.add(renderReadouts, "gpu").name("MW screen GPU").listen().disable();
      const debugReadouts = {};
      for (const channel of ["bass", "mid", "high"]) {
        Object.defineProperty(debugReadouts, channel, {
          get:() => {
            const value=this.nightSkyAudio?.audioTraceRawInput?.[channel];
            return Number.isFinite(value)?value.toFixed(5):"0.00000";
          }, set:(_value) => {},
        });
        debugRows.push(this.earthAudioFolder.add(debugReadouts, channel).name(`Live ${channel[0].toUpperCase()+channel.slice(1)}`).listen().disable().hide());
      }
      Object.defineProperty(debugReadouts, "link", {
        get:() => this.nightSkyAudio?.audioTraceInput && this.nightSkyAudio.audioTraceInput===this.nightSkyAudio.audioTraceRawInput
          ? "App = sky receiver" : "Input held / unavailable", set:(_value) => {},
      });
      debugRows.push(this.earthAudioFolder.add(debugReadouts, "link").name("Signal link").listen().disable().hide());
    }
    this.lastUpdateTime = null;
    this.flight = new EarthTravellerFlight({
      orbitCenter: this.earth.getWorldCenter(new THREE.Vector3()),
      ...ENVIRONMENT_FLIGHT,
    });
    // Opt into Earth-facing orbit only; shared adapters and other themes retain
    // their existing heading behavior. LMB translation keeps its free heading.
    this.flight.getOrbitLookTarget = () => this.flight.orbiting
      ? this.flight.orbitCenter : null;
    this.backgroundParticleField = container.parent?.children.find(
      (object) => object.isPoints && object.geometry?.getAttribute("aHue"),
    );
    if (this.backgroundParticleField) {
      this.backgroundParticleFieldWasVisible = this.backgroundParticleField.visible;
      this.backgroundParticleField.visible = false;
    }
  }

  update(state) {
    const time = state.time;
    if (!Number.isFinite(time)) return;
    const delta = this.lastUpdateTime === null ? 0 : time - this.lastUpdateTime;
    this.lastUpdateTime = time;
    this.earth.update(delta);
    this.satellites.update(delta);
    this.cradleGateway.update(delta);
    this.cradleGateway.group.visible=!this.galleryInteraction?.opened;
    // Same departure attachment as the working Engine Journey; the existing
    // TransitSystem owns animation/disposal and CameraDirector owns the camera.
    if(this.journeyDirector?.getJourney()?.id==="environment-human"&&this.transitSystem?.isActive()) {
      const wormhole=this.transitSystem.getObject();
      if(wormhole&&!wormhole.parent) {
        const crossing=this.cradleGateway.gateway.crossing;
        wormhole.position.copy(crossing.direction).multiplyScalar(-crossing.transitDistance);
        this.cradleGateway.group.add(wormhole);
      }
    }
    this.earth.getWorldCenter(this.flight.orbitCenter);
    this.flight.syncZoomOwnership();
    this.galleryInteraction?.update();
    this.blobAuraReference?.update(state.audio, time);
    if (import.meta.env.DEV && this.blobAuraReference) {
      const blob=this.blobAuraReference.blob;
      // Read the ACTUAL post-update aura pulse. The historical adapter replaces
      // body scale with a slow breath; aura scale retains bass/energy/kick motion.
      const restingAuraScale=blob.cfg.scale*1.15;
      this.referenceBlobPulse=restingAuraScale>0?blob._aura.scale.x/restingAuraScale-1:0;
      this.nightSkyAudio?.setBlobDrivenMilkyWay(
        this.earthAudioDebug?.blobDrivenMilkyWay===true && this.blobAuraReference.isExplore(),
        this.referenceBlobPulse);
    }
  }

  getEnvironment() {
    this.cradleGateway.group.visible=!this.galleryInteraction?.opened;
    this.blobAuraReference?.syncVisibility();
    return { world: false, stars: false, legacyStars: false, portal: false, stage: false };
  }

  getHomePose() {
    const center = this.earth.getWorldCenter(new THREE.Vector3());
    // Fit Earth, the satellite orbit and number badges within the smaller viewport dimension at the
    // shared 60-degree FOV, with room for the existing idle camera motion.
    const aspect = typeof window === "undefined" ? 1 : window.innerWidth / Math.max(window.innerHeight, 1);
    const halfFov = Math.atan(Math.tan(Math.PI / 6) * Math.min(Math.max(aspect, 0.1), 1));
    const distance = Math.max(6.5, EARTH_WORLD_RADIUS / Math.sin(halfFov) * 1.3);
    return { position: center.clone().add(new THREE.Vector3(0, 0, distance)), lookTarget: center };
  }

  getGateways() { return []; }

  destroy() {
    this.blobAuraReference?.destroy();
    this.flight.dispose();
    this.galleryInteraction?.dispose();
    this.cradleGateway.dispose();
    this.visualFolder?.destroy();
    this.nightSkyFolder?.destroy();
    this.earthAudioFolder?.destroy();
    this.satellites.dispose();
    this.earth.dispose();
    if (this.backgroundParticleField) {
      this.backgroundParticleField.visible = this.backgroundParticleFieldWasVisible;
    }
  }
}
