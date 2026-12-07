import * as THREE from "three";
import { GalleryRoom } from "./GalleryRoom.js";
import { layoutDenseGallery } from "./GalleryLayout.js";

// Reuse the accepted room/layout/lightbox contract with local image cards only.
export class HumanGalleryRoom extends GalleryRoom {
  constructor(container,config) {
    super(container,{...config,content:"placeholders"});
    const keep=this.monitors.filter((_,i)=>i%3===0);
    for(const monitor of this.monitors)if(!keep.includes(monitor))this.group.remove(monitor);
    this.monitors=keep;this.photoGeometry=new THREE.PlaneGeometry(1,1);
    for(const [i,monitor] of this.monitors.entries()) {
      const number=String(i+1).padStart(2,"0");
      const canvas=document.createElement("canvas");canvas.width=384;canvas.height=240;
      const ctx=canvas.getContext("2d"),accent=new THREE.Color(config.color).getStyle();
      const gradient=ctx.createLinearGradient(0,0,384,240);
      gradient.addColorStop(0,"#080e23");gradient.addColorStop(1,accent);
      ctx.fillStyle=gradient;ctx.fillRect(0,0,384,240);
      ctx.strokeStyle="#ffffff30";ctx.lineWidth=2;
      for(let ring=0;ring<5;ring++) {
        ctx.beginPath();ctx.arc(270,115,25+ring*23+(i%5)*3,0,Math.PI*2);ctx.stroke();
      }
      ctx.fillStyle="#fff";ctx.font="bold 25px system-ui";ctx.fillText(config.name,22,44);
      ctx.font="bold 76px system-ui";ctx.fillText(number,22,144);
      ctx.font="17px system-ui";ctx.fillText("IMAGE PLACEHOLDER",22,188);
      ctx.font="14px system-ui";ctx.fillText(`${config.placeholderLabel ?? "HUMAN"} ${String(config.number).padStart(2,"0")} / ${number} OF 25`,22,218);
      const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
      const material=new THREE.MeshBasicMaterial({map:texture,toneMapped:false});
      const photo={path:`${config.id}/placeholder-${number}`,width:384,height:240,
        city:config.name,title:`Placeholder ${number}`};
      this.photoMaterials.set(photo.path,material);
      monitor.userData.number=i+1;monitor.userData.photo=photo;monitor.userData.photoStatus="ready";
      monitor.name=`${config.name} · Image ${number}`;
      for(const child of monitor.children)child.visible=false;
      const screen=new THREE.Mesh(this.photoGeometry,material);screen.position.z=.09;
      monitor.add(screen);
    }
    layoutDenseGallery(this.monitors);
    this.ready=Promise.resolve();
  }
}
