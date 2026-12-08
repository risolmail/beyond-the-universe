import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";

const canvas = document.getElementById("modalPlanet3D");
const modal = document.getElementById("planetModal");
if (canvas && modal) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
  camera.position.set(0, 0, 5.1);
  const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  scene.add(new THREE.AmbientLight(0xbca5e8, 1.35));
  const key = new THREE.DirectionalLight(0xffe2bd, 3.1);
  key.position.set(-3.5, 2.2, 4.5); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9d70ff, 1.5);
  rim.position.set(3, -1.5, -3); scene.add(rim);

  const world = new THREE.Group(); scene.add(world);
  let body = null, selected = -1;
  const clock = new THREE.Clock();
  const palettes = [
    ["#b6a69a","#75645f","#39333c"], ["#f2d39b","#b9794d","#75472e"],
    ["#78c9ec","#2475bd","#174d45"], ["#ef9b6c","#bd5538","#642a24"],
    ["#e6c9a5","#b98261","#80513f"], ["#f1dfb5","#c7a477","#80664f"],
    ["#c7f7f2","#78cbd2","#397d91"], ["#8cbaff","#3159ce","#14245e"],
    ["#d9d8d2","#999894","#55545a"]
  ];

  function textureFor(i) {
    const c=document.createElement("canvas"); c.width=1024; c.height=512;
    const x=c.getContext("2d"), colors=palettes[i];
    const grad=x.createLinearGradient(0,0,0,512);
    grad.addColorStop(0,colors[0]); grad.addColorStop(.5,colors[1]); grad.addColorStop(1,colors[2]);
    x.fillStyle=grad; x.fillRect(0,0,1024,512);

    if (i===2) {
      x.fillStyle="#287b50";
      for(let n=0;n<34;n++){
        const px=Math.random()*1024, py=Math.random()*512, rx=18+Math.random()*85, ry=10+Math.random()*44;
        x.beginPath();
        for(let k=0;k<=24;k++){const a=k/24*Math.PI*2,w=.72+Math.random()*.5,xx=px+Math.cos(a)*rx*w,yy=py+Math.sin(a)*ry*w;k?x.lineTo(xx,yy):x.moveTo(xx,yy);}
        x.closePath();x.fill();
      }
    } else if ([4,5,6,7].includes(i)) {
      const bands=i===4?["#a16f55","#e9d2ad","#c08c6d","#f1dfbf","#8d604c"]:i===5?["#ad936f","#eadbb8","#c5ad84","#f5e8c9"]:i===6?["#5aaab2","#a3d9d7","#6dbbc3"]:["#173b9a","#4b7de0","#244eb7"];
      for(let y=0;y<512;y+=8+Math.random()*12){x.globalAlpha=.2+Math.random()*.28;x.fillStyle=bands[Math.floor(Math.random()*bands.length)];x.fillRect(0,y,1024,5+Math.random()*18);}
      x.globalAlpha=1;
      if(i===4){const spot=x.createRadialGradient(700,295,3,700,295,60);spot.addColorStop(0,"#bd5c42");spot.addColorStop(.7,"#d27d60");spot.addColorStop(1,"rgba(190,95,70,0)");x.fillStyle=spot;x.beginPath();x.ellipse(700,295,85,43,-.12,0,Math.PI*2);x.fill();}
    } else {
      for(let n=0;n<(i===8?1800:950);n++){const px=Math.random()*1024,py=Math.random()*512,r=1+Math.random()*(i===8?12:10);x.globalAlpha=.05+Math.random()*.19;x.fillStyle=n%2?"#fff0d8":"#35251f";x.beginPath();x.arc(px,py,r,0,Math.PI*2);x.fill();}
      x.globalAlpha=1;
    }
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t;
  }

  function show(which) {
    selected=which==="moon"?8:Number(which);
    while(world.children.length){
      const obj=world.children[0];world.remove(obj);
      obj.traverse?.(o=>{o.geometry?.dispose?.();if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{m.map?.dispose?.();m.dispose?.();});}});
    }
    const radius=selected===8?.96:1;
    body=new THREE.Mesh(new THREE.SphereGeometry(radius,96,64),new THREE.MeshStandardMaterial({map:textureFor(selected),roughness:.9}));
    if(selected===6) body.rotation.z=Math.PI*.43;
    world.add(body);
    if(selected===5){
      const ring=new THREE.Mesh(new THREE.RingGeometry(1.28,2.05,160),new THREE.MeshStandardMaterial({color:0xe3cfaa,side:THREE.DoubleSide,transparent:true,opacity:.9,roughness:1,depthWrite:false}));
      ring.rotation.x=-Math.PI/2.35; ring.rotation.y=.12; body.add(ring);
    }
    world.scale.setScalar(selected===5?.82:1);
  }
  window.showPlanetModal3D=show;

  function resize(){
    const r=canvas.getBoundingClientRect(), w=Math.max(1,r.width), h=Math.max(1,r.height);
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  const ro=new ResizeObserver(resize);ro.observe(canvas);resize();
  const mo=new MutationObserver(()=>{if(modal.classList.contains("show"))requestAnimationFrame(resize);});
  mo.observe(modal,{attributes:true,attributeFilter:["class"]});
  function animate(){
    requestAnimationFrame(animate);
    const dt=Math.min(clock.getDelta(),.05);
    if(body && modal.classList.contains("show")) body.rotation.y += dt*(selected===8?.12:.2);
    renderer.render(scene,camera);
  }
  animate();
  window.addEventListener("beforeunload",()=>{ro.disconnect();mo.disconnect();renderer.dispose();});
}
