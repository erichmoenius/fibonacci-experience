import * as THREE from "three";
import Gateway from "./cinematic/Gateway.js";
import { EngineJourney } from "./cinematic/EngineJourney.js";
import { resetVitruvianVisitsAfterReturn } from "../interactions/VitruvianGalleryInteraction.js";

// Bind the existing anatomical heart marker; no new art or Journey engine.
export class VitruvianOriginGateway {
  constructor(owner, marker) {
    this.owner = owner;
    this.id = "theme06-return-to-origin";
    this.group = marker;
    this.gateway = new Gateway(marker.position, .2, marker);
    this.gateway.enabled = false;
    this.gateway.destinationTheme = "space";
    this.gateway.journey = new EngineJourney();
    this.gateway.journey.id = "molecular-space";
    // This callback survives source disposal at BIRTH. App invokes it only
    // after completed, non-cancelled travel with the verified Space instance.
    this.gateway.journey.onSuccessfulArrival = resetVitruvianVisitsAfterReturn;
    this.gateway.crossing = { target: marker, direction: new THREE.Vector3(0, 0, 1),
      endpointDistance: .75, orientation: "forward", transitDistance: 2.5 };
  }

  select() {
    const owner = this.owner, context = owner.flightControls?.context;
    if (this.disposed || owner.disposed || !this.gateway.enabled || !owner.modelPivot.visible
      || owner.galleryInteraction?.completedVisits.size !== 7 || owner.galleryInteraction.opened
      || owner.transitSystem?.active || !context || context.cameraDirector.mode !== "explore"
      || context.cameraDirector.isInJourney() || context.journeyDirector.isActive()) return false;
    return context.beginGatewayJourney(this.gateway) !== false;
  }

  update() {
    if (this.disposed || this.owner.journeyDirector?.getJourney() !== this.gateway.journey
      || !this.owner.transitSystem?.isActive()) return;
    const wormhole = this.owner.transitSystem.getObject();
    if (wormhole && !wormhole.parent) {
      // Express the existing world-space crossing distance in the anatomical
      // marker's rotated/scaled coordinates. Rotation/Bass hierarchy stays intact.
      const position = this.group.getWorldPosition(new THREE.Vector3())
        .addScaledVector(this.gateway.crossing.direction, -this.gateway.crossing.transitDistance);
      this.group.add(wormhole);
      wormhole.position.copy(this.group.worldToLocal(position));
      wormhole.quaternion.copy(this.group.getWorldQuaternion(new THREE.Quaternion()).invert());
      const scale = this.group.getWorldScale(new THREE.Vector3());
      wormhole.scale.set(1 / scale.x, 1 / scale.y, 1 / scale.z);
    }
  }

  dispose() {
    this.disposed = true;
    this.gateway.enabled = false;
    this.gateway.target = null;
    this.gateway.crossing.target = null;
    // The existing marker system owns all visual resources.
  }
}
