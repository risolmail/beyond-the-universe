import * as THREE from "three";

const canvases = [...document.querySelectorAll(".planet-card-canvas")];
if (canvases.length) {
  const palettes = [
    ["#b8aaa0","#766b65","#38333a"], // Mercury
    ["#e6c28c","#c58d52","#85502f"], // Venus
    ["#2a8dc4","#1e6d9b","#0e3458"], // Earth
    ["#e5a06f","#b95737","#632b24"], // Mars
    ["#e8d0aa","#b78361","#8b5c48"], // Jupiter
    ["#f1dfb8","#c7a477","#80664f"], // Saturn
    ["#c9f4ef","#79cbd1","#397d91"], // Uranus
    ["#82aaff","#3159ce","#14245e"]  // Neptune
  ];

  function makeTexture(index) {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 512;
    const ctx = c.getContext("2d");
    const colors = palettes[index];
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, colors[0]);
    grad.addColorStop(.48, colors[1]);
    grad.addColorStop(1, colors[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);

    if (index === 0 || index === 3) {
      // Craters and rough terrain.
      const count = index === 0 ? 950 : 380;
      for (let n = 0; n < count; n++) {
        const x = Math.random() * 1024, y = Math.random() * 512;
        const r = index === 0 ? 2 + Math.random() * 15 : 2 + Math.random() * 10;
        const shade = index === 0 ? (n % 2 ? "#d7c8b7" : "#4a4140") : (n % 2 ? "#e8a27a" : "#71372c");
        ctx.globalAlpha = .10 + Math.random() * .25;
        ctx.fillStyle = shade;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(255,235,210,.24)"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(x-r*.12, y-r*.12, r*.78, Math.PI*1.05, Math.PI*1.9); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (index === 1) {
      // Venus: dense, layered golden cloud swirls.
      for (let n = 0; n < 90; n++) {
        ctx.globalAlpha = .08 + Math.random() * .15;
        ctx.strokeStyle = n % 2 ? "#fff0c6" : "#9c5d37";
        ctx.lineWidth = 5 + Math.random() * 18;
        ctx.beginPath();
        const y = Math.random() * 512;
        ctx.moveTo(-20, y);
        ctx.bezierCurveTo(250, y-70+Math.random()*140, 700, y+70-Math.random()*140, 1044, y-30+Math.random()*60);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (index === 2) {
      // Earth: blue oceans, green/brown continent-like land masses and polar ice.
      ctx.fillStyle = "#287b50";
      for (let n = 0; n < 32; n++) {
        const x = Math.random() * 1024, y = Math.random() * 512;
        const rx = 20 + Math.random() * 95, ry = 12 + Math.random() * 48;
        ctx.beginPath();
        for (let k = 0; k <= 26; k++) {
          const a = k / 26 * Math.PI * 2, wobble = .72 + Math.random() * .5;
          const px = x + Math.cos(a) * rx * wobble, py = y + Math.sin(a) * ry * wobble;
          if (!k) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = "rgba(239,246,239,.72)";
      ctx.fillRect(0, 0, 1024, 18); ctx.fillRect(0, 494, 1024, 18);
      ctx.globalAlpha = .25; ctx.fillStyle = "#d8f4ff";
      for (let n=0;n<80;n++){ctx.beginPath();ctx.ellipse(Math.random()*1024,Math.random()*512,10+Math.random()*55,2+Math.random()*7,Math.random(),0,Math.PI*2);ctx.fill();}
      ctx.globalAlpha = 1;
    } else if (index === 4 || index === 5 || index === 6 || index === 7) {
      // Atmospheric banding for the giant planets.
      const bands = index === 4
        ? ["#9f7058","#e8d2b1","#bf8d70","#f0dfc2","#8c5f4c"]
        : index === 5
        ? ["#ad936f","#eadbb8","#c5ad84","#f5e8c9"]
        : index === 6
        ? ["#5aaab2","#a3d9d7","#6dbbc3"]
        : ["#173b9a","#4b7de0","#244eb7"];
      for (let y = 0; y < 512; y += 5 + Math.random() * (index === 4 ? 12 : 20)) {
        ctx.globalAlpha = .18 + Math.random() * .32;
        ctx.fillStyle = bands[Math.floor(Math.random() * bands.length)];
        ctx.fillRect(0, y, 1024, 4 + Math.random() * (index === 4 ? 18 : 12));
      }
      ctx.globalAlpha = 1;
      if (index === 4) {
        const spot = ctx.createRadialGradient(700, 292, 3, 700, 292, 58);
        spot.addColorStop(0, "#b95842"); spot.addColorStop(.7, "#d27d60"); spot.addColorStop(1, "rgba(190,95,70,0)");
        ctx.fillStyle = spot; ctx.beginPath(); ctx.ellipse(700,292,82,42,-.12,0,Math.PI*2); ctx.fill();
      }
    }
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    return texture;
  }

  const renderers = [];
  const entries = [];

  canvases.forEach((canvas, index) => {
    try {
      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.25;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 1, .1, 30);
      camera.position.set(0, 0, 4.3);
      scene.add(new THREE.AmbientLight(0xc7b6e8, 1.45));
      const key = new THREE.DirectionalLight(0xffe6ca, 3.0);
      key.position.set(-3, 2.5, 4); scene.add(key);
      const rim = new THREE.DirectionalLight(0x9b70ff, 1.4);
      rim.position.set(3, -1, -3); scene.add(rim);

      const group = new THREE.Group(); scene.add(group);
      const radius = 1;
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 64, 48),
        new THREE.MeshStandardMaterial({ map: makeTexture(index), roughness: .92, metalness: 0 })
      );
      if (index === 6) sphere.rotation.z = Math.PI * .43;
      group.add(sphere);

      if (index === 5) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(1.28, 1.92, 128),
          new THREE.MeshStandardMaterial({
            color: 0xe4d0ad, side: THREE.DoubleSide, transparent: true,
            opacity: .88, roughness: 1, depthWrite: false
          })
        );
        ring.rotation.x = -Math.PI / 2.35;
        ring.rotation.y = .12;
        group.add(ring);
        group.scale.setScalar(.78);
      }

      const resize = () => {
        const rect = canvas.getBoundingClientRect();
        const w = Math.max(1, rect.width), h = Math.max(1, rect.height);
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      const observer = new ResizeObserver(resize);
      observer.observe(canvas);
      resize();

      renderers.push(renderer);
      entries.push({ renderer, scene, camera, sphere, group, observer, index });
    } catch (error) {
      console.error("3D card renderer could not start:", error);
      canvas.classList.add("planet-card-fallback");
    }
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), .05);
    for (const item of entries) {
      item.sphere.rotation.y += dt * (item.index === 5 ? .16 : .22);
      item.renderer.render(item.scene, item.camera);
    }
  }
  animate();

  window.addEventListener("beforeunload", () => {
    entries.forEach(item => { item.observer.disconnect(); item.renderer.dispose(); });
  });
}
