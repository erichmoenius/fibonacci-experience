import { EarthCradleGateway } from "./EarthCradleGateway.js";

// Reuse the accepted Theme 04 invitation, iridescence, Engine Journey and
// lifecycle. This destination is independent of every numbered gallery marker.
export class CradleVitruvianGateway extends EarthCradleGateway {
  constructor(container) {
    super(container);
    this.id = "theme05-theme06";
    this.group.name = "Cradle to Vitruvian Journey gateway";
    // Outside the DNA subtrees and forward of the four helices; visible at HOME.
    this.group.position.set(2.15, 1.75, .4);
    this.group.scale.setScalar(.6);
    this.group.userData.gatewayId = this.id;
    this.group.userData.destinationTheme = "molecular";
    this.gateway.position.copy(this.group.position);
    this.gateway.destinationTheme = "molecular";
    this.gateway.journey.id = "human-molecular";
    this.glow.material.color.set(0x80eaff);
  }
}
