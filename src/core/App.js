import { SolarWaltz } from "../systems/cinematic/SolarWaltz.js";
import { themeWheelProfile } from "../systems/cinematic/WheelZoomIntent.js";
import * as THREE from "three";
import Stats from "stats.js";
import GUI from "lil-gui";

import { Renderer } from "../graphics/Renderer.js";
import { ShaderWorld } from "../graphics/ShaderWorld.js";
import { Starfield } from "../graphics/Starfield.js";
import { ThemeStage } from "../graphics/ThemeStage.js";

import { Loop } from "./Loop.js";
import { DevHUD } from "./DevHUD.js";
import { capturePlanetaryAudioTrace } from "./PlanetaryAudioTrace.js";
import { FibonacciAudioReference } from "../dev/FibonacciAudioReference.js";

import { ScrollController } from "../engine/ScrollController.js";
import { ThemeManager } from "../engine/ThemeManager.js";

import { GalaxyTheme } from "../themes/GalaxyTheme.js";
import { PlanetaryTheme } from "../themes/PlanetaryTheme.js";
import { EnvironmentTheme } from "../themes/EnvironmentTheme.js";
import { HumanTheme } from "../themes/HumanTheme.js";
import { DigitalVitruvianTheme as MolecularTheme } from "../themes/DigitalVitruvianTheme.js";
import { MoviesTheme } from "../themes/MoviesTheme.js";
import { SpaceTheme } from "../themes/SpaceTheme.js";

import { createParticleField } from "../particles/ParticleField.js";
import { createParticleMaterial } from "../particles/ParticleShader.js";

import AudioManager from "../audio/AudioManager.js";

import { ExploreDirector } from "../systems/cinematic/ExploreDirector.js";
import { InteractionManager } from "../interactions/InteractionManager.js";
import CameraDirector, {
  CameraMode,
} from "../systems/cinematic/CameraDirector.js";
import JourneyDirector from "../systems/cinematic/JourneyDirector.js";
import TransitSystem from "../systems/transit/TransitSystem.js";

// Bump when the intended Space Plasma baseline changes.
const SPACE_PLASMA_GUI_BASELINE = "blob-pass-2";

export class App {
  constructor() {
    // ------------------------------------------------
    // 🎬 CORE
    // ------------------------------------------------

    this.renderer = new Renderer();

    this.scene = this.renderer.scene;
    this.camera = this.renderer.camera;

    this.activeGateway = null;

    this.armedGateway = null;

    this.acceptanceRaycaster = new THREE.Raycaster();

    this.acceptancePointer = new THREE.Vector2();

    this.acceptanceClick = {
      pointerId: null,
      startX: 0,
      startY: 0,
      moved: false,
    };

    // ------------------------------------------------
    // 🎬 CINEMATIC CAMERA
    // ------------------------------------------------

    this.cameraDirector = new CameraDirector(
      this.camera,
      this.renderer.renderer.domElement,
    );

    this.cameraDirector.onReturnHome = () => {
      this.restoreSavedSettingsAfterReturn();
    };

    this.exploreDirector = new ExploreDirector(this.cameraDirector);

    this.journeyDirector = new JourneyDirector(this.cameraDirector);

    this.journeyDirector.onApproach = (coreObject) => {
      if (this.journeyDirector.getJourney()?.id === "planetary-environment") return;
      this.cameraDirector.beginCoreApproach(coreObject);
    };

    this.journeyDirector.onHorizon = (coreObject) => {
      if (this.journeyDirector.getJourney()?.id === "planetary-environment") return;
      this.cameraDirector.beginCoreHorizon(coreObject);
    };

    this.journeyDirector.onSingularity = (crossing) => {
      if (this.journeyDirector.getJourney()?.id === "planetary-environment") return;
      this.cameraDirector.beginCrossing(crossing);
    };

    this.transitSystem = new TransitSystem();

    this.cameraDirector.journeyDirector = this.journeyDirector;

    this.cameraDirector.onFlightFinished = () => {
      console.log("🎬 App: Flight complete");
    };

    this.journeyDirector.onTransit = (type) => {
      if (this.journeyDirector.getJourney()?.id === "planetary-environment") return;
      console.log("🌌 Transit requested:", type);

      this.transitSystem.start(type);
    };

    // ------------------------------------------------
    //
    // 🧡 GATEWAY INVITATION
    //
    // ------------------------------------------------

    this.journeyDirector.onGatewayReady = (ready, gateway) => {
      console.log(ready ? "🧡 APP — INVITATION ON" : "🖤 APP — INVITATION OFF");

      if (ready) {
        this.activeGateway = gateway;
        this.armedGateway = gateway;
      } else {
        this.activeGateway = null;
        if (this.armedGateway?.readinessOnly || this.armedGateway === this.themeManager.activeTheme?.earthGateway) this.disarmArmedInvitation();
      }

      const theme = this.themeManager.activeTheme;

      theme?.engine?.setInvitation(ready);
    };

    this.journeyDirector.onTransitEnd = () => {
      console.log("🌌 Transit ended");

      this.transitSystem.stop();
    };

    this.journeyDirector.onJourneyFinished = () => {
      if (this.journeyDirector.getJourney()?.id === "galaxy-planetary") this.renderer.clearJourney2Dissolve?.();
      console.log("🌌 EXPLORE");

      if (this.journeyDirector.getJourney()?.id === "planetary-environment") {
        console.log("Journey 3 COMPLETE: OUR WORLD exploration");
      }
      this.cameraDirector.finishTravel(this.journeyDirector.getJourney()?.id !== "planetary-environment");
      const originReturn = this.journeyDirector.getJourney();
      if (originReturn?.id === "molecular-space" && originReturn.completed && !originReturn.cancelled
        && this.themeManager.activeThemeName === "space" && originReturn.arrivalTheme === this.themeManager.activeTheme
        && this.cameraDirector.mode === "explore" && !this.transitSystem.isActive()) {
        originReturn.onSuccessfulArrival?.();
        originReturn.onSuccessfulArrival = null;
        originReturn.arrivalTheme = null;
      }
      if (this.journeyDirector.getJourney()?.id === "galaxy-planetary") this.startSolarWaltz?.();
    };

    this.journeyDirector.onVoidStart = () => {
      if (this.journeyDirector.getJourney()?.id === "galaxy-planetary") return;
      if (this.journeyDirector.getJourney()?.id === "planetary-environment") {
        this.journeyDirector.getJourney().maskHandoff();
        return;
      }
      console.log("🌑 VOID");

      this.renderer.fadeOut(this.journeyDirector.getJourney()?.voidFadeDuration ?? 1);
    };

    this.journeyDirector.onBirth = (destinationTheme) => {
      console.log("✨ BIRTH");

      if (
        !destinationTheme ||
        !this.themeManager.themes.has(destinationTheme)
      ) {
        console.error(
          "Journey destination theme is unavailable:",
          destinationTheme,
        );
        if (this.journeyDirector.getJourney()?.id === "molecular-space") {
          this.cameraDirector.finishTravel();
          this.journeyDirector.stop();
          this.transitSystem.stop();
          this.cameraDirector.returnHome(this.themeManager.activeTheme.getHomePose(), true);
          this.renderer.fadeIn(0.3);
        }
        if (this.journeyDirector.getJourney()?.id === "planetary-environment") {
          this.cameraDirector.finishTravel();
          this.journeyDirector.stop();
          this.transitSystem.stop();
          this.pendingSavedReturnTheme = this.themeManager.activeTheme;
          this.cameraDirector.returnHome(this.themeManager.activeTheme.getHomePose());
          this.renderer.fadeIn(0.3);
        }
        return;
      }

      const earthJourney = this.journeyDirector.getJourney()?.id === "planetary-environment"
        ? this.journeyDirector.getJourney() : null;
      if (earthJourney) {
        earthJourney.captureArrival();
        earthJourney.birthDissolve = this.renderer.captureJourney3Dissolve?.(earthJourney.pose) ?? null;
        earthJourney.maskHandoff();
        // Release source-object camera references before disposing Planetary.
        this.cameraDirector.finishTravel();
        this.cameraDirector.beginJourney(earthJourney);
        this.journeyDirector.activeJourneyTarget = null;
        this.journeyDirector.activeJourneyCrossing = null;
      }
      const galaxyJourney = this.journeyDirector.getJourney()?.id === "galaxy-planetary"
        ? this.journeyDirector.getJourney() : null;
      if (galaxyJourney) this.renderer.captureJourney2Dissolve?.(galaxyJourney);
      this.themeManager.activate(destinationTheme);
      if (galaxyJourney) this.renderer.journey2Dissolve?.setDestination(this.themeManager.activeTheme?.solarSystem?.sun);
      this.applyActiveThemeFlight();
      if (this.themeManager.activeTheme.earthGateway || destinationTheme === "human" || destinationTheme === "molecular" || destinationTheme === "space") {
        this.initializeActiveTheme();
        this.journeyDirector.gatewayReady = false;
      }
      if (earthJourney) {
        this.initializeActiveTheme();
        this.themeManager.activeTheme.loadFlightSettings(false);
        this.loadGUISettings();
        console.log("Journey 3 BIRTH: OUR WORLD activated");
      }
      this.activeGateway = null;
      this.armedGateway = null;
      this.journeyDirector.setGateways(
        this.themeManager.activeTheme.getGateways(),
      );

      const originReturn = this.journeyDirector.getJourney()?.id === "molecular-space"
        ? this.journeyDirector.getJourney() : null;
      const pose = this.themeManager.activeTheme?.getHomePose?.() ?? (originReturn ? {
        position: this.cameraDirector.homePosition.clone(), lookTarget: this.cameraDirector.homeLookTarget.clone(),
      } : null);

      if (pose) {
        if (earthJourney) {
          const earth = this.themeManager.activeTheme.earth;
          earthJourney.setArrivalPose(pose, earth?.ready, earth);
          if (earthJourney.birthDissolve) earthJourney.birthDissolve.destination = earth;
          // The single camera update below establishes this pose while opaque.
          // No callback camera write or parallel destination flight during BIRTH.
        } else {
          this.cameraDirector.travel(pose);
        }
      }

      if (!earthJourney && !galaxyJourney) this.renderer.fadeIn(this.journeyDirector.getJourney()?.birthFadeDuration ?? 3);
      if (originReturn && destinationTheme === "space" && pose) originReturn.arrivalTheme = this.themeManager.activeTheme;
    };

    console.log("🎬 Cinematic system initialized");

    this.renderer.portal = null;

    // ------------------------------------------------
    // 🎛️ GUI
    // ------------------------------------------------

    this.gui = new GUI();

    this.gui.title("Hero Core");
    if (import.meta.env.DEV) this.audioReferenceLab = new FibonacciAudioReference(this);

    // ------------------------------------------------
    // 🎧 AUDIO
    // ------------------------------------------------

    this.audio = new AudioManager();

    window.addEventListener(
      "pointerdown",
      async () => {
        console.log("🎤 Initializing audio...");

        await this.audio.init();
      },
      { once: true },
    );

    window.audio = this.audio;

    // ------------------------------------------------
    // 🔓 AUDIO UNLOCK
    // ------------------------------------------------

    window.addEventListener(
      "pointerdown",

      async () => {
        try {
          if (
            this.audio.audioContext &&
            this.audio.audioContext.state === "suspended"
          ) {
            await this.audio.audioContext.resume();

            console.log("🔓 AudioContext resumed");
          }
        } catch (err) {
          console.error(err);
        }
      },

      { once: true },
    );

    // ------------------------------------------------
    // 🌍 ENVIRONMENT
    // ------------------------------------------------

    this.world = new ShaderWorld(this.scene);

    this.stars = new Starfield(this.scene);

    this.stage = new ThemeStage(this.scene);

    // ------------------------------------------------
    // 🧠 ENGINE
    // ------------------------------------------------

    this.scroll = new ScrollController();

    // ------------------------------------------------
    // 🎨 THEMES
    // ------------------------------------------------

    this.themeManager = new ThemeManager(
      this.stage.getContent(),

      this.gui,
    );

    this.themeManager.register("space", SpaceTheme);
    this.themeManager.register("galaxy", GalaxyTheme);
    this.themeManager.register("planetary", PlanetaryTheme);
    this.themeManager.register("environment", EnvironmentTheme);
    this.themeManager.register("human", HumanTheme);
    this.themeManager.register("molecular", MolecularTheme);
    this.themeManager.register("movies", MoviesTheme);

    // ------------------------------------------------
    // 🚀 START THEME
    // ------------------------------------------------

    this.themeManager.activate("space");
    this.applyActiveThemeFlight();

    this.themeManager.activeTheme.journeyDirector = this.journeyDirector;

    this.themeManager.activeTheme.transitSystem = this.transitSystem;

    this.journeyDirector.setGateways(
      this.themeManager.activeTheme.getGateways(),
    );

    this.devHUD = new DevHUD(this);

    // ------------------------------------------------
    // ✨ PARTICLES
    // ------------------------------------------------

    this.setupParticles();

    // ------------------------------------------------
    // 🖱️ INTERACTION
    // ------------------------------------------------

    this.interactionManager = new InteractionManager(
      document.getElementById("hero-root"),

      this.gui,
    );

    this.interactionManager.setMode("off");

    // ------------------------------------------------
    // 🖱️ INPUT
    // ------------------------------------------------

    this.isBoosting = false;

    this.intensity = 0;

    // ------------------------------------------------
    // 🖱️ MOUSE
    // ------------------------------------------------

    this.mouse = {
      x: 0,
      y: 0,
    };

    this.parallax = {
      x: 0,
      y: 0,
    };

    this.mouseVel = {
      x: 0,
      y: 0,
    };

    this.flight = {
      x: 0,
      y: 0,
      z: 0,
    };

    this.wheel = {
      delta: 0,
    };

    // ------------------------------------------------
    // 🎬 CINEMATIC
    // ------------------------------------------------

    this.cinematic = {
      parallaxStrength: 0.25,

      masterBoost: 1.0,

      flightSpeed: 0.05,

      flightDamping: 0.92,

      idleCameraMotion: 0.2,
    };

    // ------------------------------------------------
    // ⏱️ TIME
    // ------------------------------------------------

    this.time = 0;

    // ------------------------------------------------
    // ⚙️ SETUP
    // ------------------------------------------------

    this.setupInput();
    this.setupMouse();
    this.setupThemeSwitching();
    this.setupGui();

    // ------------------------------------------------
    // 📊 STATS
    // ------------------------------------------------

    this.stats = new Stats();

    document.body.appendChild(this.stats.dom);

    // ------------------------------------------------
    // 🔁 LOOP
    // ------------------------------------------------

    this.loop = new Loop(
      this.update.bind(this),

      this.renderer.render.bind(this.renderer),
    );

    this.loop.start();
  }

  // ------------------------------------------------
  // 🎛️ GUI
  // ------------------------------------------------

  setupGui() {
    // ------------------------------------------------
    // 🎬 CAMERA
    // ------------------------------------------------

    const cinematic = this.gui.addFolder("🎬 Cinematic");
    this.cinematicFolder = cinematic;

    cinematic.add(this.cinematic, "parallaxStrength", 0, 1, 0.01);

    cinematic.add(this.cinematic, "masterBoost", 0, 3, 0.01);
    this.syncThemeGUI();

    // ------------------------------------------------
    // 🎧 AUDIO
    // ------------------------------------------------

    const audioFolder = this.gui.addFolder("🎧 Audio");

    audioFolder
      .add(this.audio, "smoothing", 0.01, 0.95, 0.01)
      .onChange((value) => {
        if (this.audio.analyser) {
          this.audio.analyser.smoothingTimeConstant = value;
        }
      });

    audioFolder.open();

    // ------------------------------------------------
    // 💾 SETTINGS
    // ------------------------------------------------

    const saveFolder = this.gui.addFolder("💾 Settings");

    saveFolder.add(
      {
        save: () => {
          this.saveGUISettings();
        },
      },
      "save",
    );

    saveFolder.add(
      {
        load: () => {
          this.loadGUISettings();
        },
      },
      "load",
    );

    audioFolder.open();
  }

  // ------------------------------------------------
  // ✨ PARTICLES
  // ------------------------------------------------

  setupParticles() {
    const geo = createParticleField(6000);

    const mat = createParticleMaterial();

    this.points = new THREE.Points(
      geo.geometry,

      mat,
    );

    this.material = mat;

    this.scene.add(this.points);
  }

  // ------------------------------------------------
  // 🖱️ INPUT
  // ------------------------------------------------

  setupInput() {
    const canvas = this.renderer.renderer.domElement;

    window.addEventListener(
      "pointerdown",
      (event) => {
        if (!this.acceptReadyProximityGateway(event)) return;

        event.preventDefault();
        event.stopPropagation();
      },
      true,
    );

    canvas.addEventListener(
      "pointerdown",

      () => {
        this.isBoosting = true;
      },
    );

    window.addEventListener(
      "pointerup",

      (event) => {
        this.isBoosting = false;

        this.evaluateCoreAcceptance(event);
      },
    );

    window.addEventListener("pointercancel", () => {
      this.resetAcceptanceClick();
    });

    window.addEventListener("blur", () => {
      this.resetAcceptanceClick();
    });
  }

  // ------------------------------------------------
  // 🖱️ MOUSE
  // ------------------------------------------------

  setupMouse() {
    window.addEventListener(
      "pointermove",

      (e) => {
        if (this.isGUIEvent(e)) return;
        this.trackAcceptanceMovement(e);

        const x = e.clientX / window.innerWidth;
        const y = e.clientY / window.innerHeight;

        const nx = (x - 0.5) * 2;
        const ny = (y - 0.5) * 2;

        this.mouseVel.x = nx - this.mouse.x;
        this.mouseVel.y = ny - this.mouse.y;

        this.mouse.x = nx;
        this.mouse.y = ny;

        console.log(
          "mouse",
          this.mouse.x,
          this.mouse.y,
          "scroll",
          window.scrollY,
        );
      },
    );

    window.addEventListener("pointerdown", (event) => {
      this.beginAcceptanceClick(event);
    });

    // TEMP DEBUG
    window.addEventListener(
      "pointerdown",

      (e) => {
        console.log("🖱️ APP POINTER DOWN", e.pointerType, e.clientX, e.clientY);
      },
    );

    window.addEventListener(
      "wheel",

      (e) => {
        if (this.isGUIEvent(e)) return;
        if (
          this.cameraDirector.isMode(CameraMode.EXPLORE) &&
          !this.journeyDirector.isActive() &&
          this.themeManager.activeTheme?.handleInspectionWheel?.(e, this.camera, this.renderer.renderer.domElement)
        ) {
          this.cameraDirector.wheelZoom.cancel();
          e.preventDefault();
          return;
        }
        if (this.cameraDirector.handleWheelZoom(e)) {
          e.preventDefault();
          return;
        }
        this.wheel.delta += e.deltaY * 0.001;
      },
      { passive: false },
    );

    // Journey LMB temporarily disabled
    //
    // IMPORTANT:
    // Do not restore this yet.
    // We are testing FreeFlight first.

    // TEMP DEBUG
    window.addEventListener(
      "pointerdown",

      (e) => {
        if (e.button !== 0) return;

        console.log("🖱️ LMB → FreeFlight");
      },
    );
  }

  startSolarWaltz() {
    const theme = this.themeManager.activeTheme;
    const sun = theme?.solarSystem?.sun;
    if (this.solarWaltz || this.themeManager.activeThemeName !== "planetary" || !sun) return false;
    const camera = this.cameraDirector.camera;
    const position = camera.getWorldPosition(new THREE.Vector3());
    const distance = Math.max(1, position.distanceTo(this.cameraDirector.currentTarget));
    const lookTarget = position.clone().addScaledVector(camera.getWorldDirection(new THREE.Vector3()), distance);
    this.solarWaltz = new SolarWaltz(sun, { position, lookTarget }, this.time);
    this.solarWaltzTheme = theme;
    this.resetAcceptanceClick();
    this.disarmArmedInvitation();
    this.cameraDirector.beginJourney(this.solarWaltz);
    // Adopt exactly the rendered starting pose, including the last BIRTH frame.
    this.cameraDirector.update(0);
    return true;
  }

  updateSolarWaltz() {
    if (!this.solarWaltz) return;
    if (this.themeManager.activeTheme !== this.solarWaltzTheme) {
      this.stopSolarWaltz();
      return;
    }
    this.solarWaltz.update(this.time);
  }

  stopSolarWaltz() {
    const waltz = this.solarWaltz;
    if (!waltz) return;
    if (!waltz.completed) waltz.cancel();
    if (this.cameraDirector.journey === waltz) this.cameraDirector.finishTravel();
    waltz.dispose();
    this.solarWaltz = this.solarWaltzTheme = null;
    this.resetAcceptanceClick();
    this.disarmArmedInvitation();
  }

  beginAcceptanceClick(event) {
    if (this.solarWaltz) return;
    if (this.isGUIEvent(event) || event.button !== 0) return;

    this.acceptanceClick.pointerId = event.pointerId;
    this.acceptanceClick.startX = event.clientX;
    this.acceptanceClick.startY = event.clientY;
    this.acceptanceClick.moved = false;
  }

  acceptReadyProximityGateway(event) {
    if (this.solarWaltz) return false;
    if (this.isGUIEvent(event)) return false;
    const journeyGateway = this.activeGateway;

    if (
      event.button !== 0 ||
      !this.journeyDirector.gatewayReady ||
      journeyGateway !== this.armedGateway ||
      journeyGateway?.acceptanceMode !== "proximity-lmb" ||
      (!journeyGateway.journey && !journeyGateway.readinessOnly) ||
      this.journeyDirector.isActive()
    )
      return false;

    // Galaxy inspection and intentional acceptance share the rendered hit target.
    // Proximity remains a separate requirement; optical enlargement cannot arm a journey.
    if (journeyGateway.target?.hitInspectionPointer && !journeyGateway.target.hitInspectionPointer(
      event, this.camera, this.renderer.renderer.domElement,
    )) return false;

    if (journeyGateway.journey?.id === "planetary-environment") {
      if (!this.cameraDirector.isMode(CameraMode.EXPLORE) || !journeyGateway.enabled ||
          !journeyGateway.contains(this.cameraDirector.position) ||
          !this.themeManager.themes.has(journeyGateway.destinationTheme)) return false;
      const bounds = this.renderer.renderer.domElement.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return false;
      this.acceptancePointer.set(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
      );
      this.acceptanceRaycaster.setFromCamera(this.acceptancePointer, this.camera);
      if (!this.acceptanceRaycaster.intersectObject(journeyGateway.target, false).length) return false;
      journeyGateway.intentCount += 1;
    }

    if (journeyGateway.readinessOnly) {
      // Observe the existing intent route without consuming LMB or flight.
      // Recheck live position: Earth may have moved since the latest frame.
      if (!this.cameraDirector.isMode(CameraMode.EXPLORE) ||
          !journeyGateway.enabled || !journeyGateway.contains(this.cameraDirector.position)) return false;
      journeyGateway.intentCount += 1;
      return false;
    }

    console.log("JOURNEY_ACCEPTED: gateway proximity");

    this.isBoosting = false;
    this.resetAcceptanceClick();
    return this.beginGatewayJourney(journeyGateway) !== false;
  }

  trackAcceptanceMovement(event) {
    if (event.pointerId !== this.acceptanceClick.pointerId) return;

    const dx = event.clientX - this.acceptanceClick.startX;
    const dy = event.clientY - this.acceptanceClick.startY;
    const threshold = this.cameraDirector.freeFlight.dragThreshold;

    if ((event.buttons & 1) === 0) return;

    if (Math.hypot(dx, dy) >= threshold) {
      this.acceptanceClick.moved = true;
    }
  }

  evaluateCoreAcceptance(event) {
    if (this.isGUIEvent(event)) {
      this.resetAcceptanceClick();
      return;
    }
    const click = this.acceptanceClick;
    const threshold = this.cameraDirector.freeFlight.dragThreshold;
    const theme = this.themeManager.activeTheme;
    const innerCore = theme?.engine?.core?.innerCore;
    const journeyGateway = this.armedGateway;
    const acceptsProximityClick =
      journeyGateway?.acceptanceMode === "proximity-lmb";
    const canvas = this.renderer.renderer.domElement;
    const bounds = canvas.getBoundingClientRect();

    try {
      if (
        event.pointerId !== click.pointerId ||
        click.moved ||
        event.buttons !== 0 ||
        !journeyGateway?.journey ||
        this.journeyDirector.isActive() ||
        !bounds.width ||
        !bounds.height
      )
        return;

      const movementDistance = Math.hypot(
        event.clientX - click.startX,
        event.clientY - click.startY,
      );

      if (movementDistance > threshold) return;

      if (acceptsProximityClick) {
        return;
      } else {
        if (!innerCore?.visible) return;

        this.acceptancePointer.set(
          ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
          -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
        );

        this.acceptanceRaycaster.setFromCamera(
          this.acceptancePointer,
          this.camera,
        );

        const hits = this.acceptanceRaycaster.intersectObject(innerCore, false);

        if (!hits.length) return;

        console.log("JOURNEY_ACCEPTED: engine core");
      }

      this.beginGatewayJourney(journeyGateway);
    } finally {
      this.resetAcceptanceClick();
    }
  }

  beginGatewayJourney(journeyGateway) {
    if (this.solarWaltz) return false;
    const journey = journeyGateway.journey;
    const theme = this.themeManager.activeTheme;

    if (journey.id === "planetary-environment" && this.renderer.canCaptureJourney3
      && !this.renderer.canCaptureJourney3(theme?.solarSystem?.earthGlobe)) {
      this.showNotification("Journey 3 requires loaded Earth textures. Please retry when Earth is ready.");
      return false;
    }

    if (
      journey.id === "engine" &&
      journeyGateway.target === theme?.engine?.core?.object
    ) {
      theme.engine.acceptInvitation();
    }

    this.disarmArmedInvitation();

    journeyGateway.target?.resetInspection?.();
    if (journey.id === "planetary-environment") {
      journey.prepareDescent(this.cameraDirector, journeyGateway.target, this.renderer.fadeOverlay);
    }
    this.cameraDirector.beginJourney(journey);

    this.journeyDirector.begin(
      journey,
      journeyGateway.target,
      journeyGateway.crossing,
      journeyGateway.destinationTheme,
    );
    if (import.meta.env.DEV) this.audioReferenceLab?.syncVisibility();
  }

  resetAcceptanceClick() {
    this.acceptanceClick.pointerId = null;
    this.acceptanceClick.startX = 0;
    this.acceptanceClick.startY = 0;
    this.acceptanceClick.moved = false;
  }

  disarmArmedInvitation() {
    this.armedGateway = null;
  }

  // ------------------------------------------------
  // 🎬 THEME SWITCHING
  // ------------------------------------------------

  setupThemeSwitching() {
    window.addEventListener(
      "keydown",

      (e) => {
        const editing = e.target?.closest?.("input, textarea, select, [contenteditable]");
        if (e.code !== "Escape" && editing) return;
        if ((e.code === "KeyF" || e.code === "KeyG") &&
          (e.ctrlKey || e.metaKey || e.altKey)) return;
        if (e.code === "KeyF") {
          if (!e.repeat) {
            const gui = this.themeManager.activeTheme?.createFlightGUI();
            gui?.show(gui._hidden);
          }
          return;
        }
        console.log("Key:", e.code);
        console.log("Camera mode:", this.cameraDirector.mode);
        console.log("Journey active:", this.journeyDirector.isActive());

        if (e.code === "KeyD" && !e.repeat) {
          if (e.shiftKey) this.devHUD.toggleMode();
          else this.devHUD.toggle();
        }

        if (import.meta.env.DEV && e.code === "KeyT" && !e.repeat) {
          const slowMotionEnabled = this.journeyDirector.toggleSlowMotion();

          console.log(
            `JOURNEY SLOW-MO: ${slowMotionEnabled ? "3x" : "OFF"}`,
          );

          this.devHUD.update(true);
          return;
        }

        const developmentThemes = {
          Digit1: "space",
          Digit2: "galaxy",
          Digit3: "planetary",
          Digit4: "environment",
          Digit5: "human",
          Digit6: "molecular",
          Digit7: "movies",
        };

        const themeName = developmentThemes[e.code];
        if (themeName) {
          this.switchDevelopmentTheme(themeName);
          return;
        }

        if (e.code === "Digit8") {
          this.renderer.fadeOut(1);
        }

        if (e.code === "Digit9") {
          this.renderer.fadeIn(4);
        }

        // TEMP DEBUG
        if (e.code === "KeyI") {
          const engine = this.themeManager.activeTheme?.engine;

          if (engine?.object) {
            this.cameraDirector.inspect(engine.getInspectionPose());
          }
        }

        if (e.code === "Escape" && !e.repeat) {
          this.stopSolarWaltz?.();
          if (this.journeyDirector.getJourney?.()?.id === "galaxy-planetary") {
            this.renderer.clearJourney2Dissolve?.();
            this.renderer.fadeIn(0);
          }
          if (this.journeyDirector.getJourney?.()?.id === "planetary-environment") {
            console.log("Journey 3 CANCEL: ESC");
            this.cameraDirector.finishTravel();
            this.transitSystem.stop();
            this.renderer.fadeIn(0.3);
          }
          this.pendingSavedReturnTheme = this.themeManager.activeTheme;
          const homePose = this.themeManager.activeTheme?.getHomePose?.();
          this.themeManager.activeTheme?.resetInspection?.();
          this.cameraDirector.returnHome(homePose);

          this.journeyDirector.stop();
          this.disarmArmedInvitation();
        }

        if (e.code === "KeyG" && !e.repeat) {
          const editing = e.target?.closest?.("input, textarea, select, [contenteditable]");
          if (!editing) this.gui.show(this.gui._hidden);
        }
      },
    );
  }

  restoreSavedSettingsAfterReturn() {
    // Only ESC requests F restoration. Other Return Home callers retain their
    // existing G-load contract. Discard requests belonging to a replaced theme.
    const theme = this.pendingSavedReturnTheme;
    this.pendingSavedReturnTheme = null;
    if (theme && theme === this.themeManager.activeTheme) {
      theme.loadFlightSettings(false);
    }
    this.loadGUISettings();
  }

  switchDevelopmentTheme(themeName) {
    this.stopSolarWaltz?.();
    this.renderer.clearJourney2Dissolve?.();
    if (["planetary-environment", "molecular-space"].includes(this.journeyDirector.getJourney?.()?.id)) this.renderer.fadeIn(0.3);
    this.cameraDirector.cancel();
    this.cameraDirector.finishTravel();
    this.journeyDirector.stop();
    this.transitSystem.stop();
    this.journeyDirector.gatewayReady = false;
    this.activeGateway = null;
    this.disarmArmedInvitation();

    this.themeManager.activate(themeName);
    this.applyActiveThemeFlight();
    this.initializeActiveTheme();
    this.journeyDirector.setGateways(
      this.themeManager.activeTheme.getGateways(),
    );

    const pose = this.themeManager.activeTheme.getHomePose?.();
    this.cameraDirector.returnHome(pose, true);
  }

  initializeActiveTheme() {
    const theme = this.themeManager.activeTheme;

    if (!theme) return;

    theme.journeyDirector = this.journeyDirector;

    theme.transitSystem = this.transitSystem;
  }

  applyActiveThemeFlight() {
    const visible = this.flightGUITheme?.flightControls?.gui
      ? !this.flightGUITheme.flightControls.gui._hidden : false;
    this.flightGUITheme?.disposeFlightGUI();
    const theme = this.themeManager.activeTheme;
    this.cameraDirector.setExploreTravel(theme?.flight ?? null);
    this.cameraDirector.wheelZoom.configure(themeWheelProfile(theme, this.themeManager.activeThemeName));
    this.cameraDirector.wheelZoomBlocked = () => this.journeyDirector.isActive()
      || this.transitSystem.active || Boolean(this.solarWaltz);
    if (!theme) return;
    theme.initializeFlightControls({
      cameraDirector: this.cameraDirector,
      journeyDirector: this.journeyDirector,
      beginGatewayJourney: gateway => this.beginGatewayJourney(gateway),
      notify: (text) => this.showNotification(text),
    });
    this.flightGUITheme = theme;
    if (visible) theme.createFlightGUI().show();
  }

  isGUIEvent(event) {
    return Boolean(event.target?.closest?.(".lil-gui"));
  }

  // ------------------------------------------------
  // 🧠 STATE
  // ------------------------------------------------

  buildState() {
    const audio = this.audio.getState();
    this.audioState = audio; // Reuse the existing sample for read-only diagnostics.

    // 🔥 DEBUG
    console.log(audio);

    return {
      progress: this.scroll.getProgress(),

      intensity: this.intensity,

      time: this.time,

      travelerPosition: this.cameraDirector.position,

      mouse: this.mouse,

      parallax: this.parallax,

      flight: this.flight,

      wheel: this.wheel,

      // Theme 3 follows the star path: unavailable input must not reuse FFT.
      // Keep the raw AudioManager sample above for diagnostics/other themes.
      audio: this.themeManager.activeThemeName === "planetary"
        && (!this.audio.source || this.audio.audioContext?.state !== "running")
        ? undefined : audio,
    };
  }

  // ------------------------------------------------
  // 🌍 ENVIRONMENT
  // ------------------------------------------------

  syncThemeGUI() {
    const themeName = this.themeManager.activeThemeName;
    if (!this.cinematicFolder || this.guiThemeName === themeName) return;
    this.guiThemeName = themeName;
    // These two legacy controls keep their values/implementations in every theme.
    this.cinematicFolder.show(themeName !== "planetary");
  }

  updateEnvironment() {
    this.syncThemeGUI();
    const theme = this.themeManager.activeTheme;

    const env = theme?.getEnvironment ? theme.getEnvironment() : {};
    const cameraFar = theme?.getCameraFar?.() ?? 100;
    if (this.camera.far !== cameraFar) {
      this.camera.far = cameraFar;
      this.camera.updateProjectionMatrix();
    }

    this.world.setActive(env.world ?? true);

    this.renderer.celestialStarfield.setTheme(this.themeManager.activeThemeName);
    const planetarySky = this.renderer.celestialStarfield.planetaryOpticalSky;
    if (planetarySky) {
      // Reuse this frame's AudioManager sample. OFF ignores stale FFT values.
      const starAudio = this.audio.source && this.audio.audioContext?.state === "running"
        ? this.audioState : undefined;
      planetarySky.updateAudio(starAudio, this.time,
        !this.journeyDirector.isActive() && !this.transitSystem.active && !this.solarWaltz,
        theme.audioSettings);
    }
    const earthSky = this.renderer.celestialStarfield.earthNightSky;
    if (earthSky) {
      // A read-only reference for Earth GUI diagnostics; the renderer owns the sky.
      theme.nightSkyAudio = earthSky;
      earthSky.audioTraceRawInput = this.audioState;
      earthSky.setAudioDebug(theme.earthAudioDebug?.audioDebug===true);
      earthSky.setMilkyWayRenderTest(theme.earthAudioDebug?.milkyWayRenderTest===true);
      const skyAudio = this.audio.source && this.audio.audioContext?.state === "running"
        ? this.audioState : undefined;
      earthSky.audioInputStatus = !this.audio.source ? "No audio source"
        : this.audio.audioContext?.state !== "running" ? "Context not running"
        : this.journeyDirector.isActive() || this.transitSystem.active ? "Journey hold"
        : theme.galleryInteraction?.opened ? "Gallery hold" : "Live input";
      earthSky.updateAudio(skyAudio, this.time,
        !this.journeyDirector.isActive() && !this.transitSystem.active
        && !theme.galleryInteraction?.opened, theme.earthAudioSettings);
    }
    this.renderer.setBloomEnabled(this.themeManager.activeThemeName === "planetary");
    // CelestialStarfield is only the distant sky. Themes may keep the legacy
    // local field in front of it; themes without the celestial sky retain the
    // legacy behavior by default.
    this.stars.setVisible(
      env.legacyStars ?? !this.renderer.celestialStarfield.active,
    );

    this.stage?.setVisible(env.stage ?? true);
  }

  // ------------------------------------------------
  // 💾 SAVE GUI
  // ------------------------------------------------

  saveGUISettings() {
    const data = this.gui.save();

    // Keep manual Save/Load intact; distinguish current tuning from legacy saves.
    if (this.themeManager.activeThemeName === "space") {
      data.plasmaBaselineVersion = SPACE_PLASMA_GUI_BASELINE;
    }

    const key = `hero-core-gui-${this.themeManager.activeThemeName}`;

    localStorage.setItem(key, JSON.stringify(data));

    console.log("💾 GUI saved");

    this.showNotification("💾 GUI Saved");
  }

  // ------------------------------------------------
  // 📂 LOAD GUI
  // ------------------------------------------------

  loadGUISettings() {
    const key = `hero-core-gui-${this.themeManager.activeThemeName}`;

    try {
      const raw = localStorage.getItem(key);
      if (!raw) return;
      const data = JSON.parse(raw);

      // Only obsolete Plasma tuning is excluded; current saves restore normally.
      if (
        this.themeManager.activeThemeName === "space" &&
        data.plasmaBaselineVersion !== SPACE_PLASMA_GUI_BASELINE
      ) {
        delete data.folders?.["🫧 Plasma"];
      }

      this.gui.load(data);
      this.gui.controllersRecursive().forEach((controller) => controller.updateDisplay());

      console.log("📂 GUI loaded");

      this.showNotification("📂 GUI Loaded");
    } catch (err) {
      console.error(err);
    }
  }

  // ------------------------------------------------
  // 🔔 NOTIFICATION
  // ------------------------------------------------

  showNotification(text) {
    const old = document.getElementById("hero-notification");

    if (old) {
      old.remove();
    }

    const div = document.createElement("div");

    div.id = "hero-notification";

    div.textContent = text;

    div.style.position = "fixed";

    div.style.top = "20px";

    div.style.right = "20px";

    div.style.padding = "12px 18px";

    div.style.background = "rgba(0,0,0,0.75)";

    div.style.color = "#fff";

    div.style.borderRadius = "8px";

    div.style.zIndex = "99999";

    div.style.fontFamily = "sans-serif";

    document.body.appendChild(div);

    setTimeout(() => {
      div.remove();
    }, 2000);
  }

  // ------------------------------------------------
  // 🎥 CAMERA
  // ------------------------------------------------

  updateCamera() {
    this.cameraDirector.setParallax(
      this.mouse,
      this.cinematic.parallaxStrength,
    );

    if (this.cameraDirector.isMode(CameraMode.TRAVEL)) return;

    this.cameraDirector.setLookTarget(2.8, 0, -8);
  }

  // =====================================================
  // 🎬 HERO CORE FRAME CONTRACT
  //
  // Every frame MUST execute these phases:
  //
  // 1. INPUT
  //    Mouse, keyboard, wheel, audio, scroll
  //
  // 2. STATE
  //    Build shared immutable state
  //
  // 3. CAMERA
  //    CameraDirector receives input and updates camera
  //
  // 4. WORLD
  //    Environment, world systems, stars, gateways
  //
  // 5. THEME
  //    Active theme receives state
  //
  // 6. UI
  //    Debug GUI, Stats
  //
  // Never remove an entire phase.
  // Move responsibilities INSIDE a phase only.
  // =====================================================

  // ------------------------------------------------
  // 🔄 UPDATE
  // ------------------------------------------------

  update() {
    this.stats.begin();

    // ------------------------------------------------
    // ⏱️ TIME
    // ------------------------------------------------

    const previousFrameTime = this.time;
    this.time = performance.now() * 0.001;
    // A7 metadata only; the existing simulation clock/deltas stay unchanged.
    this.audioTraceDelta = this.audioTraceFrame === undefined ? 0 : this.time - previousFrameTime;
    this.audioTraceFrame = (this.audioTraceFrame ?? 0) + 1;

    // ------------------------------------------------
    // 🧠 SYSTEMS
    // ------------------------------------------------

    this.scroll.updateScroll();

    // ------------------------------------------------
    // ⚡ INTENSITY
    // ------------------------------------------------

    const target = this.isBoosting ? 1 : 0;

    this.intensity += (target - this.intensity) * 0.08;

    this.intensity = THREE.MathUtils.clamp(this.intensity, 0, 1);

    const state = this.buildState();

    this.interactionManager.update(state);

    this.updateCamera();

    const activeJourney = this.journeyDirector.getJourney?.();
    const descentDelta = (activeJourney?.id === "planetary-environment" || activeJourney?.id === "galaxy-planetary")
      ? activeJourney.getFrameDelta?.(this.time) ?? 0.016 : 0.016;
    const journeyCameraDelta = this.journeyDirector.isActive()
      ? this.journeyDirector.getScaledDelta(descentDelta)
      : 0.016;

    const descentTheme = this.journeyDirector.getJourney()?.id === "planetary-environment"
      && this.themeManager.activeTheme?.updateBeforeGatewayDetection ? this.themeManager.activeTheme : null;
    if (descentTheme) this.themeManager.update(state);
    const descentJourney = activeJourney?.id === "planetary-environment" ? activeJourney : null;
    // Journey 3 clock/callbacks prepare this frame's state before its one camera
    // update. Other journeys preserve their established camera-first ordering.
    if (descentJourney) this.journeyDirector.update(this.cameraDirector.getPosition(), descentDelta);
    this.updateSolarWaltz?.();
    this.cameraDirector.update(descentJourney?.completed ? 0 : journeyCameraDelta,
      Math.max(0, Math.min(this.time - previousFrameTime, 0.1)));
    this.journeyDirector.timeline?.samplePresentation(this.cameraDirector.journey);
    if (this.solarWaltz?.completed) this.stopSolarWaltz();

    this.exploreDirector.update(0.016);

    // Moving planetary targets must advance once before proximity detection.
    // Other themes keep their established update order.
    const gatewayTheme = this.themeManager.activeTheme;
    if (gatewayTheme?.updateBeforeGatewayDetection && gatewayTheme !== descentTheme) this.themeManager.update(state);
    if (!descentJourney) this.journeyDirector.update(this.cameraDirector.getPosition(), descentDelta);

    this.transitSystem.update(0.016);
    if (import.meta.env.DEV) this.audioReferenceLab?.update(this.audioState, this.time);

    this.updateEnvironment();

    if (this.themeManager.activeTheme !== gatewayTheme || !gatewayTheme?.updateBeforeGatewayDetection) {
      this.themeManager.update(state);
    }

    this.themeManager.activeTheme?.updateFlightGUI();
    if (import.meta.env.DEV && this.devHUD.visible) capturePlanetaryAudioTrace(this);
    this.devHUD.update();

    // ------------------------------------------------
    // ✨ PARTICLES
    // ------------------------------------------------

    this.points.rotation.y += 0.0003 + this.intensity * 0.001;

    this.points.rotation.x = Math.sin(this.time * 0.1) * 0.03;

    if (this.material?.uniforms?.uTime) {
      this.material.uniforms.uTime.value += 0.01;
    }

    // ------------------------------------------------
    // 🖱️ RESET
    // ------------------------------------------------

    this.wheel.delta = 0;

    // ------------------------------------------------
    // 📊 END STATS
    // ------------------------------------------------

    this.stats.end();
  }
}
