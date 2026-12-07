import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MolecularTheme } from "./MolecularTheme.js";
import { BlobAuraReferenceA12 } from "../systems/dev/BlobAuraReferenceA12.js";
import { VitruvianBassPulse, VITRUVIAN_AUDIO_SETTINGS } from "../systems/VitruvianBassPulse.js";
import { VitruvianGateways } from "../systems/VitruvianGateways.js";
import { VitruvianGalleryInteraction } from "../interactions/VitruvianGalleryInteraction.js";
import { VitruvianOriginGateway } from "../systems/VitruvianOriginGateway.js";

// Theme 06 v0.1. The previous MolecularTheme remains intact for recovery.
export class DigitalVitruvianTheme extends MolecularTheme {
  initializeFlightControls(context) {
    super.initializeFlightControls(context);
    this.galleryInteraction?.dispose();
    this.galleryInteraction = new VitruvianGalleryInteraction(this, context.cameraDirector, this.audioReactivityFolder?.parent);
    if (import.meta.env.DEV) {
      this.referenceContext = context;
      this.blobAuraReference?.syncVisibility();
    }
  }

  constructor(container, gui) {
    super(container, gui);
    this.group.name = "DigitalVitruvianTheme";
    this.identifier.visible = false;
    this.transporter.visible = false;
    this.transporterRing.visible = false;
    this.disposed = false;
    this.loadError = null;
    this.audioSettings = VITRUVIAN_AUDIO_SETTINGS;
    if (gui) {
      this.audioReactivityFolder = gui.addFolder("Vitruvian Audio Reactivity");
      this.audioReactivityFolder.add(this.audioSettings, "enabled").name("Enabled").listen()
        .onChange(() => this.bassPulse?.update(undefined, 0, this.audioSettings));
      this.audioReactivityFolder.add(this.audioSettings, "bassStrength", 0, 5, .05).name("Bass Strength").listen()
        .onChange(value => {
          this.audioSettings.bassStrength = Number.isFinite(value) ? THREE.MathUtils.clamp(value, 0, 5) : 0;
          if (this.audioSettings.bassStrength === 0) this.bassPulse?.resetBass();
        });
      this.audioReactivityFolder.add(this.audioSettings, "midStrength", 0, 5, .05).name("Mid Strength").listen()
        .onChange(value => {
          this.audioSettings.midStrength = Number.isFinite(value) ? THREE.MathUtils.clamp(value, 0, 5) : 0;
          if (this.audioSettings.midStrength === 0 && this.bassPulse) this.bassPulse.midAmount.value = 0;
        });
      this.audioReactivityFolder.add(this.audioSettings, "highStrength", 0, 5, .05).name("High Strength").listen()
        .onChange(value => {
          this.audioSettings.highStrength = Number.isFinite(value) ? THREE.MathUtils.clamp(value, 0, 5) : 0;
          if (this.audioSettings.highStrength === 0 && this.bassPulse) this.bassPulse.highAmount.value = 0;
        });
    }
    // Rotate only the centered GLB; the reference and background stay outside.
    this.modelPivot = new THREE.Group();
    this.modelPivot.name = "VitruvianRotationPivot";
    this.modelPivot.rotation.order = "YXZ";
    this.group.add(this.modelPivot);
    this.rotationTarget = new THREE.Vector2();
    this.rotationDragging = false;
    const updateFlight = this.flight.update.bind(this.flight);
    this.flight.update = (delta, horizontal, pointerY, orbiting, traveling, chorded, ...pose) => {
      // Existing cursor input maps physical RMB to the adapter's orbit flag.
      // Chorded buttons also give RMB ownership, preventing camera orbit/flight.
      const rotating = orbiting || chorded;
      if (rotating && this.model) {
        this.rotationTarget.y += horizontal * .005;
        if (this.rotationDragging) {
          this.rotationTarget.x += (pointerY - this.rotationPointerY) * .005;
        }
        this.rotationPointerY = pointerY;
      }
      this.rotationDragging = rotating && Boolean(this.model);
      const dt = Math.min(Math.max(delta, 0), .05);
      this.modelPivot.rotation.x = THREE.MathUtils.damp(this.modelPivot.rotation.x, this.rotationTarget.x, 16, dt);
      this.modelPivot.rotation.y = THREE.MathUtils.damp(this.modelPivot.rotation.y, this.rotationTarget.y, 16, dt);
      // Snap only the imperceptible tail so release settles to an exact stop.
      for (const axis of ["x", "y"]) {
        if (Math.abs(this.modelPivot.rotation[axis] - this.rotationTarget[axis]) < 1e-5) {
          this.modelPivot.rotation[axis] = this.rotationTarget[axis];
        }
      }
      updateFlight(delta, horizontal, pointerY, false, traveling && !rotating, rotating, ...pose);
    };
    if (import.meta.env.DEV) {
      // Reuse Theme 05's adapter, preset, Explore gate and original audio sample.
      this.blobAuraReference = new BlobAuraReferenceA12(this.group,
        () => this.referenceContext?.cameraDirector.mode === "explore"
          && !this.referenceContext.journeyDirector.isActive()
          && !this.referenceContext.cameraDirector.isInJourney()
          && !this.transitSystem?.active);
      this.blobAuraReference.group.position.set(-2.9, 2.3, -1);
      this.blobAuraReference.group.scale.setScalar(.22);
      if (gui) {
        const reference = this.blobAuraReference;
        const visibility = {
          get referenceBlob() { return reference.enabled; },
          set referenceBlob(value) { reference.enabled = value; reference.syncVisibility(); },
        };
        this.audioReferenceFolder = gui.addFolder("Vitruvian Audio Reference");
        this.audioReferenceFolder.add(visibility, "referenceBlob").name("Reference Blob").listen();
      }
    }
    this.modelReady = new GLTFLoader().loadAsync(
      `${import.meta.env.BASE_URL}models/digital_vitruvian_v01.glb`,
    ).then(({ scene }) => {
      if (this.disposed) {
        this.disposeModel(scene);
        return;
      }
      // Uniformly fit and center the complete authored figure and its frame.
      // glTF already supplies Y-up orientation and emissive blue materials.
      const bounds = new THREE.Box3().setFromObject(scene);
      const scale = 3.8 / bounds.getSize(new THREE.Vector3()).y;
      scene.position.copy(bounds.getCenter(new THREE.Vector3())).multiplyScalar(-scale);
      scene.scale.setScalar(scale);
      this.bassPulse = new VitruvianBassPulse(scene);
      this.model = scene;
      this.modelPivot.add(scene);
      this.gateways = new VitruvianGateways(scene, this.bassPulse.body);
      this.originGateway = new VitruvianOriginGateway(this, this.gateways.markers[6]);
      this.galleryInteraction?.syncProgress();
    }).catch(error => {
      if (this.disposed) return;
      this.loadError = error;
      console.error("Theme 06: Digital Vitruvian GLB failed to load", error);
    });
  }

  // Both consume the original frame sample independently; rotation uses input.
  update(state) {
    this.galleryInteraction?.update();
    if (import.meta.env.DEV) this.blobAuraReference?.update(state.audio, state.time);
    const context = this.flightControls?.context;
    const allowed = context?.cameraDirector.mode === "explore"
      && !context.journeyDirector.isActive() && !context.cameraDirector.isInJourney()
      && !this.transitSystem?.active;
    this.bassPulse?.update(state.audio, state.time, this.audioSettings, allowed);
    this.originGateway?.update();
  }

  getEnvironment() {
    if (import.meta.env.DEV) this.blobAuraReference?.syncVisibility();
    return { ...super.getEnvironment(), world: false, stage: false };
  }

  disposeModel(model) {
    const geometries = new Set();
    const materials = new Set();
    const textures = new Set();
    model.traverse(object => {
      if (object.geometry) geometries.add(object.geometry);
      for (const material of [].concat(object.material ?? [])) {
        materials.add(material);
        for (const value of Object.values(material)) {
          if (value?.isTexture) textures.add(value);
        }
      }
    });
    geometries.forEach(geometry => geometry.dispose());
    materials.forEach(material => material.dispose());
    textures.forEach(texture => texture.dispose());
    model.removeFromParent();
  }

  destroy() {
    this.disposed = true;
    this.galleryInteraction?.dispose();
    this.originGateway?.dispose();
    this.audioReactivityFolder?.destroy();
    if (import.meta.env.DEV) {
      this.blobAuraReference?.destroy();
      this.audioReferenceFolder?.destroy();
    }
    this.gateways?.dispose();
    if (this.model) this.disposeModel(this.model);
    super.destroy();
  }
}
