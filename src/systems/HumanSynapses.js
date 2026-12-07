import * as THREE from "three";
import { HUMAN_GALLERIES } from "../config/humanGalleries.js";

// Selectable, numbered neuron markers attached directly to existing DNA beads.
export class HumanSynapses {
  constructor(cradle) {
    this.geometries=[new THREE.IcosahedronGeometry(.30,1),
      new THREE.CylinderGeometry(.025,.025,1,6),new THREE.SphereGeometry(.075,10,8)];
    this.materials=[];this.textures=[];
    const axis=new THREE.Vector3(0,1,0);
    this.synapses=HUMAN_GALLERIES.map(config=>{
      const {spin,energyMaterial}=cradle.helices[config.helix];
      const beads=spin.children.filter(o=>o.isMesh&&o.material===energyMaterial);
      const bead=beads[Math.round(config.progress*59)*2+config.strand];
      const outward=new THREE.Vector3(bead.position.x,0,bead.position.z).normalize();
      const node=new THREE.Group();node.name=`${String(config.number).padStart(2,"0")} — ${config.name}`;
      node.userData={number:config.number,galleryId:config.id,category:config.name};
      node.position.copy(outward).multiplyScalar(.9);bead.add(node);
      const core=new THREE.MeshBasicMaterial({color:config.color,toneMapped:false});
      const branch=new THREE.MeshBasicMaterial({color:new THREE.Color(config.color).multiplyScalar(.6),toneMapped:false});
      this.materials.push(core,branch);
      node.add(new THREE.Mesh(this.geometries[0],core));
      const stem=(direction,length,material,origin=new THREE.Vector3())=>{
        const mesh=new THREE.Mesh(this.geometries[1],material);
        mesh.scale.y=length;mesh.quaternion.setFromUnitVectors(axis,direction);
        mesh.position.copy(origin).addScaledVector(direction,length/2);node.add(mesh);
      };
      stem(outward.clone().negate(),.9,branch);
      for(let j=0;j<4+config.number;j++) {
        const angle=j*Math.PI*2/(4+config.number);
        const direction=new THREE.Vector3(Math.cos(angle),Math.sin(angle),.28*Math.sin(angle*2+config.number)).normalize();
        stem(direction,.58,branch);
        const tip=new THREE.Mesh(this.geometries[2],core);tip.position.copy(direction).multiplyScalar(.58);node.add(tip);
      }
      const canvas=document.createElement("canvas");canvas.width=256;canvas.height=96;
      const ctx=canvas.getContext("2d");
      ctx.fillStyle="rgba(5,9,24,.85)";ctx.fillRect(0,0,256,96);
      ctx.strokeStyle=new THREE.Color(config.color).getStyle();ctx.lineWidth=4;ctx.strokeRect(2,2,252,92);
      ctx.textAlign="center";ctx.fillStyle="#fff";ctx.font="bold 34px system-ui";
      ctx.fillText(String(config.number).padStart(2,"0"),128,38);
      ctx.font="21px system-ui";ctx.fillText(config.name,128,73);
      const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
      const labelMaterial=new THREE.SpriteMaterial({map:texture,depthWrite:false,toneMapped:false});
      const label=new THREE.Sprite(labelMaterial);label.position.set(0,.96,0);label.scale.set(1.5,.5625,1);
      label.renderOrder=4;node.add(label);
      this.materials.push(labelMaterial);this.textures.push(texture);
      return node;
    });
  }

  dispose() {
    for(const node of this.synapses)node.removeFromParent();
    for(const geometry of this.geometries)geometry.dispose();
    for(const material of this.materials)material.dispose();
    for(const texture of this.textures)texture.dispose();
  }
}
