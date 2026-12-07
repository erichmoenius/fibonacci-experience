import * as THREE from "three";
import Gateway from "./cinematic/Gateway.js";
import { EngineJourney } from "./cinematic/EngineJourney.js";

// Theme 05 invitation; reuses the established Engine Journey and app camera flow.
export class EarthCradleGateway {
  constructor(container) {
    this.id="theme04-theme05-placeholder";
    this.group=new THREE.Group();this.group.name="Theme 05 gateway placeholder";
    this.group.position.set(-7,2.8,-1.2);
    this.group.userData={gatewayId:this.id,destinationTheme:"human",placeholder:false,selected:false};
    container.add(this.group);
    this.material=new THREE.ShaderMaterial({
      uniforms:{uTime:{value:0},uSelected:{value:0}},
      vertexShader:/* glsl */ `
        varying vec3 vNormal,vView,vPosition;
        void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);
          vNormal=normalize(normalMatrix*normal);vView=-mv.xyz;vPosition=position;
          gl_Position=projectionMatrix*mv;}`,
      fragmentShader:/* glsl */ `
        uniform float uTime,uSelected;varying vec3 vNormal,vView,vPosition;
        void main(){float rim=pow(1.0-abs(dot(normalize(vNormal),normalize(vView))),2.0);
          float phase=rim*.8+vPosition.y*.17+uTime*.035;
          vec3 film=.5+.5*cos(6.283185*(phase+vec3(0.0,.33,.67)));
          vec3 color=mix(vec3(.035,.025,.11),film,.65+.35*rim);
          gl_FragColor=vec4(color*(.8+rim*.9+uSelected*.3),1.0);
          #include <colorspace_fragment>
        }`,
      toneMapped:false,
    });
    this.knot=new THREE.Mesh(new THREE.TorusKnotGeometry(.65,.18,128,16,2,3),this.material);
    this.knot.name="Iridescent gateway knot";this.group.add(this.knot);
    this.core=new THREE.Mesh(new THREE.SphereGeometry(.22,24,16),
      new THREE.MeshBasicMaterial({color:0xffeaff,toneMapped:false}));
    this.core.name="Gateway glowing core";this.group.add(this.core);
    const canvas=document.createElement("canvas");canvas.width=canvas.height=64;
    const ctx=canvas.getContext("2d"),gradient=ctx.createRadialGradient(32,32,0,32,32,32);
    gradient.addColorStop(0,"rgba(255,255,255,1)");
    gradient.addColorStop(.2,"rgba(255,255,255,.5)");
    gradient.addColorStop(.55,"rgba(255,255,255,.12)");
    gradient.addColorStop(1,"rgba(255,255,255,0)");
    ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
    this.glowTexture=new THREE.CanvasTexture(canvas);
    this.glow=new THREE.Sprite(new THREE.SpriteMaterial({map:this.glowTexture,color:0xbda2ff,
      transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));
    this.glow.scale.setScalar(2.4);this.group.add(this.glow);
    this.gateway=new Gateway(this.group.position,1.3,this.group);
    this.gateway.destinationTheme="human";
    this.gateway.journey=new EngineJourney();
    this.gateway.journey.id="environment-human";
    this.gateway.crossing={target:this.group,direction:new THREE.Vector3(0,0,1),
      endpointDistance:.75,orientation:"forward",transitDistance:2.5};
    this.time=0;this.selected=false;
  }

  hit(raycaster,obstructionDistance=Infinity) {
    if(this.disposed||!this.group.visible)return false;
    this.group.updateWorldMatrix(true,true);
    const hit=raycaster.intersectObjects([this.knot,this.core],false)[0];
    return Boolean(hit&&hit.distance<obstructionDistance);
  }

  select() {
    if(this.disposed)return;
    this.selected=true;this.group.userData.selected=true;
    this.material.uniforms.uSelected.value=1;
    this.glow.material.opacity=.85;
    return this.onSelect?.(this.gateway);
  }

  update(delta) {
    if(this.disposed)return;
    this.time+=Number.isFinite(delta)?Math.max(0,Math.min(delta,.1)):0;
    this.material.uniforms.uTime.value=this.time;
    this.knot.rotation.set(.3+this.time*.05,this.time*.11,.2);
    this.core.scale.setScalar((this.selected?1.18:1)*(1+.045*Math.sin(this.time*1.6)));
  }

  dispose() {
    if(this.disposed)return;
    this.disposed=true;this.group.removeFromParent();
    this.gateway.enabled=false;this.gateway.target=null;this.gateway.crossing.target=null;
    this.knot.geometry.dispose();this.material.dispose();
    this.core.geometry.dispose();this.core.material.dispose();
    this.glow.material.dispose();this.glowTexture.dispose();
    this.group.clear();
  }
}
