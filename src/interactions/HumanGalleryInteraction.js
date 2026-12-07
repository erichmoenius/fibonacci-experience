import * as THREE from "three";
import { EarthGalleryInteraction } from "./EarthGalleryInteraction.js";
import { HUMAN_GALLERIES } from "../config/humanGalleries.js";
import { HumanGalleryRoom } from "../systems/HumanGalleryRoom.js";
import { CitiesGalleryControls } from "../ui/CitiesGalleryControls.js";

// Thin Theme 05 adapter. The accepted Earth pointer, inspection, wheel, return
// and disposal methods remain unchanged and are inherited directly.
export class HumanGalleryInteraction extends EarthGalleryInteraction {
  constructor(theme,cameraDirector,gui,eventWindow=window,documentRoot=document) {
    // Both legacy visibility slots map to the one Cradle subtree. This view
    // does not construct an Earth or satellite system in Theme 05.
    super({container:theme.container,flight:theme.flight,
      earth:{group:theme.cradle.group},satellites:{group:theme.cradle.group},
      cradleGateway:theme.vitruvianGateway},cameraDirector,eventWindow,documentRoot);
    this.owner=theme;
    // Base construction has no GUI/media side effects for its temporary records.
    for(const gallery of this.galleries.values())gallery.controls.dispose();
    this.galleries=new Map(HUMAN_GALLERIES.map(config=>[config.number,{
      config,room:null,controls:new CitiesGalleryControls(gui,cameraDirector.camera,config),
    }]));
    this.activeGallery=this.galleries.get(1);
  }

  hit(event) {
    if(event.target!==this.canvas||!this.owner.cradle.group.visible)return false;
    const bounds=this.canvas.getBoundingClientRect();if(!bounds.width||!bounds.height)return false;
    const camera=this.director.camera;camera.updateWorldMatrix(true,false);
    this.owner.cradle.group.updateWorldMatrix(true,true);
    this.pointer.set((event.clientX-bounds.left)/bounds.width*2-1,-(event.clientY-bounds.top)/bounds.height*2+1);
    this.raycaster.setFromCamera(this.pointer,camera);
    const obstruction=this.raycaster.intersectObject(this.owner.cradle.baby,true)[0];
    const nodes=this.owner.synapses.synapses;
    const direct=this.raycaster.intersectObjects(nodes,true)[0];
    if(direct) {
      if(obstruction&&obstruction.distance<direct.distance)return false;
      let node=direct.object;while(node&&!this.galleries.has(node.userData.number))node=node.parent;
      return node?.userData.number??false;
    }
    const targets=[];
    for(const node of nodes) {
      const center=node.getWorldPosition(new THREE.Vector3()),projected=center.clone().project(camera);
      if(projected.z< -1||projected.z>1)continue;
      const radius=Math.max(.18,center.distanceTo(camera.position)*2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*14/bounds.height);
      const point=this.raycaster.ray.intersectSphere(new THREE.Sphere(center,radius),new THREE.Vector3());
      if(!point)continue;
      const distance=point.distanceTo(camera.position);
      if(!obstruction||obstruction.distance>distance)targets.push({number:node.userData.number,distance});
    }
    targets.sort((a,b)=>a.distance-b.distance);
    // Preserve all seven synapse targets and their halos before Journey entry.
    // The inherited short-release handler routes this gateway ID to select().
    return targets[0]?.number ?? (this.owner.vitruvianGateway?.hit(this.raycaster,obstruction?.distance)
      ? this.owner.vitruvianGateway.id : false);
  }

  open(number=1) {
    if(this.opened||this.disposed||!this.owner.cradle.group.visible||this.director.mode!=="explore"||this.director.isInJourney())return false;
    const gallery=this.galleries.get(number);if(!gallery)return false;
    gallery.room??=new HumanGalleryRoom(this.owner.container,gallery.config);
    return super.open(number);
  }

  showControls() {
    super.showControls();
    this.back.textContent="Back to Cradle";
    this.controls.dataset.humanGallery=this.activeGallery.config.id;
  }
}
