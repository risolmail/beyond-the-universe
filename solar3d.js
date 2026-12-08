import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/controls/OrbitControls.js";

const canvas = document.getElementById("solar3dCanvas");
const viewport = document.getElementById("solar3dViewport");
const loading = document.getElementById("solar3dLoading");
const tooltip = document.getElementById("solar3dTooltip");

if (canvas && viewport) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x090512, 0.0024);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 2500);
  camera.position.set(0, 95, 175);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.045;
  controls.minDistance = 45;
  controls.maxDistance = 360;
  controls.maxPolarAngle = Math.PI * 0.88;
  controls.target.set(0, 0, 0);

  scene.add(new THREE.AmbientLight(0x9b83c7, 0.8));
  const sunLight = new THREE.PointLight(0xffd29a, 1700, 1000, 1.65);
  sunLight.position.set(0, 0, 0);
  scene.add(sunLight);

  // Soft, distant star field.
  const starCount = 2400;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const radius = 430 + Math.random() * 950;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = radius * Math.cos(phi);
    starPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  const starMaterial = new THREE.PointsMaterial({ color: 0xe5d7ff, size: 1.45, transparent: true, opacity: 0.85, sizeAttenuation: true });
  const stars = new THREE.Points(starGeometry, starMaterial);
  scene.add(stars);

  // Sun with a glowing sprite-like halo.
  const sunGeometry = new THREE.SphereGeometry(7.2, 48, 48);
  const sunMaterial = new THREE.MeshBasicMaterial({ color: 0xffb84d });
  const sun = new THREE.Mesh(sunGeometry, sunMaterial);
  scene.add(sun);

  const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: createGlowTexture(), color: 0xff9d3d, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
  }));
  sunGlow.scale.set(45, 45, 1);
  scene.add(sunGlow);

  const planetSpecs = [
    { name:"Mercury", radius:0.8, orbit:13, color:0x9c928a, speed:0.95, size:0.85, index:0 },
    { name:"Venus", radius:1.35, orbit:19, color:0xd6a66d, speed:0.72, size:1.25, index:1 },
    { name:"Earth", radius:1.5, orbit:26, color:0x347fd1, speed:0.58, size:1.4, index:2 },
    { name:"Mars", radius:1.05, orbit:34, color:0xc45a3b, speed:0.47, size:1.05, index:3 },
    { name:"Jupiter", radius:4.1, orbit:46, color:0xc79b78, speed:0.25, size:3.7, index:4 },
    { name:"Saturn", radius:3.5, orbit:61, color:0xd7bd91, speed:0.19, size:3.1, index:5 },
    { name:"Uranus", radius:2.35, orbit:77, color:0x75c5ce, speed:0.14, size:2.1, index:6 },
    { name:"Neptune", radius:2.25, orbit:94, color:0x4168cf, speed:0.11, size:2.0, index:7 }
  ];

  const planetObjects = [];
  const clickable = [];
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const clock = new THREE.Clock();
  let paused = false;
  let selectedPlanet = null;

  planetSpecs.forEach((spec, index) => {
    // Orbit path.
    const orbitCurve = new THREE.EllipseCurve(0, 0, spec.orbit, spec.orbit, 0, Math.PI * 2, false, 0);
    const orbitPoints = orbitCurve.getPoints(180).map(p => new THREE.Vector3(p.x, 0, p.y));
    const orbitGeometry = new THREE.BufferGeometry().setFromPoints(orbitPoints);
    const orbitLine = new THREE.LineLoop(orbitGeometry, new THREE.LineBasicMaterial({ color: 0x8e70b5, transparent: true, opacity: 0.24 }));
    scene.add(orbitLine);

    const pivot = new THREE.Group();
    scene.add(pivot);

    const surfaceTexture = makePlanetTexture(index);
    const material = new THREE.MeshStandardMaterial({
      map: surfaceTexture,
      color: 0xffffff,
      roughness: index === 0 ? 0.98 : 0.86,
      metalness: 0.01
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(spec.radius, 64, 48), material);
    mesh.position.set(spec.orbit, 0, 0);
    mesh.userData.planetIndex = index;
    pivot.add(mesh);
    clickable.push(mesh);

    // A thin, animated cloud shell gives Earth a more layered appearance.
    if (index === 2) {
      const cloudTexture = makeCloudTexture();
      const clouds = new THREE.Mesh(
        new THREE.SphereGeometry(spec.radius * 1.018, 64, 48),
        new THREE.MeshStandardMaterial({
          map: cloudTexture, transparent: true, opacity: 0.48,
          blending: THREE.NormalBlending, depthWrite: false, roughness: 1
        })
      );
      clouds.name = "earth-cloud-layer";
      mesh.add(clouds);
    }

    // Earth's Moon: a small cratered satellite orbiting the Earth.
    if (index === 2) {
      const moonOrbit = new THREE.Group();
      moonOrbit.position.copy(mesh.position);
      pivot.add(moonOrbit);

      const moonTexture = makeMoonTexture();
      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 48, 36),
        new THREE.MeshStandardMaterial({ map: moonTexture, roughness: 1, metalness: 0 })
      );
      moon.position.set(4.6, 0.15, 0);
      moon.userData.isMoon = true;
      moon.userData.planetIndex = 2;
      moonOrbit.add(moon);
      clickable.push(moon);
      moon.userData.moonOrbit = moonOrbit;
    }

    // Saturn's broad, textured ring system.
    if (index === 5) {
      const ringTexture = makeSaturnRingTexture();
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(spec.radius * 1.28, spec.radius * 2.45, 160),
        new THREE.MeshStandardMaterial({
          map: ringTexture, side: THREE.DoubleSide, transparent: true,
          opacity: 0.96, roughness: 1, depthWrite: false
        })
      );
      ring.rotation.x = -Math.PI / 2.35;
      ring.name = "saturn-rings";
      mesh.add(ring);
    }

    planetObjects.push({ pivot, mesh, spec, angle: Math.random() * Math.PI * 2 });
  });

  // Keep the Moon orbit group associated with Earth's moving pivot.
  const earthObject = planetObjects[2];
  if (earthObject) {
    const moonMesh = clickable.find(object => object.userData.isMoon);
    if (moonMesh) earthObject.moonOrbit = moonMesh.userData.moonOrbit;
  }

  // Procedural canvas textures: no extra image downloads are required.
  function canvasTexture(canvas) {
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return texture;
  }

  function makePlanetTexture(index) {
    const w = 1024, h = 512;
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d");

    const palettes = [
      ["#6d625e", "#b4a79a", "#4b4546"], // Mercury
      ["#8f5736", "#e3bd82", "#c88755"], // Venus
      ["#063b78", "#1474a5", "#2d8b50"], // Earth
      ["#682b20", "#d66c45", "#e2a16c"], // Mars
      ["#b88965", "#ead0aa", "#8c5b43"], // Jupiter
      ["#a98d68", "#e8d3a7", "#77614b"], // Saturn
      ["#3d8d9b", "#a4e1df", "#5ab7c1"], // Uranus
      ["#102c82", "#356ee0", "#67a2ef"]  // Neptune
    ][index];

    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, palettes[1]);
    gradient.addColorStop(0.5, palettes[0]);
    gradient.addColorStop(1, palettes[2]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    if (index === 2) {
      // Stylized ocean and irregular continent silhouettes.
      ctx.fillStyle = "#247b4d";
      for (let n = 0; n < 22; n++) {
        const x = Math.random() * w, y = Math.random() * h;
        const rx = 22 + Math.random() * 105, ry = 12 + Math.random() * 52;
        ctx.beginPath();
        for (let p = 0; p <= 18; p++) {
          const a = p / 18 * Math.PI * 2;
          const wobble = 0.72 + Math.random() * 0.55;
          const px = x + Math.cos(a) * rx * wobble;
          const py = y + Math.sin(a) * ry * wobble;
          if (p === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = "rgba(226,239,205,.55)";
      ctx.fillRect(0, 0, w, 18);
      ctx.fillRect(0, h - 18, w, 18);
    } else if (index === 4 || index === 5 || index === 6 || index === 7) {
      // Atmospheric bands on the gas and ice giants.
      const colors = index === 4
        ? ["#9d7056", "#e4c39c", "#b27e61", "#f0d8b4", "#8d604c"]
        : index === 5
        ? ["#a68a68", "#e6d4ae", "#c1a77f", "#f0dfbb"]
        : index === 6
        ? ["#5aaab2", "#a3d9d7", "#6dbbc3"]
        : ["#173b9a", "#4b7de0", "#244eb7"];
      for (let y = 0; y < h; y += 13 + Math.random() * 17) {
        ctx.globalAlpha = 0.18 + Math.random() * 0.28;
        ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
        ctx.fillRect(0, y, w, 5 + Math.random() * 24);
      }
      ctx.globalAlpha = 1;
      if (index === 4) {
        // Jupiter's Great Red Spot.
        ctx.save();
        ctx.translate(700, 295);
        ctx.rotate(-0.12);
        const spot = ctx.createRadialGradient(0, 0, 4, 0, 0, 65);
        spot.addColorStop(0, "#bd5c42");
        spot.addColorStop(0.65, "#d27d60");
        spot.addColorStop(1, "rgba(190,95,70,0)");
        ctx.fillStyle = spot;
        ctx.scale(1.65, 0.72);
        ctx.beginPath(); ctx.arc(0, 0, 65, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    } else {
      // Mottled rocky texture for Mercury, Venus and Mars.
      for (let n = 0; n < 950; n++) {
        const x = Math.random() * w, y = Math.random() * h;
        const r = 1 + Math.random() * (index === 0 ? 8 : 13);
        ctx.globalAlpha = 0.06 + Math.random() * 0.2;
        ctx.fillStyle = n % 2 ? "#fff0d2" : "#35251f";
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    return canvasTexture(c);
  }

  function makeMoonTexture() {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 512;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#bdbbb7"); g.addColorStop(0.5, "#85827f"); g.addColorStop(1, "#d0ceca");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 1700; i++) {
      const x = Math.random()*1024, y = Math.random()*512;
      const r = 1.5 + Math.random()*13;
      const shade = Math.random() > 0.5 ? 235 : 48;
      ctx.fillStyle = `rgba(${shade},${shade},${shade},${0.08+Math.random()*0.24})`;
      ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle = "rgba(35,35,35,.13)";
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(x-r*.18,y-r*.18,r*.78,0,Math.PI*2); ctx.stroke();
    }
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return texture;
  }

  function makeCloudTexture() {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 512;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);
    for (let i = 0; i < 360; i++) {
      const x = Math.random() * c.width, y = Math.random() * c.height;
      const rx = 8 + Math.random() * 42, ry = 2 + Math.random() * 11;
      ctx.fillStyle = `rgba(245,248,255,${0.08 + Math.random() * 0.2})`;
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, Math.random() * 0.4, 0, Math.PI * 2); ctx.fill();
    }
    return canvasTexture(c);
  }

  function makeSaturnRingTexture() {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 64;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 0, 64);
    g.addColorStop(0, "rgba(130,103,73,.25)");
    g.addColorStop(0.18, "rgba(226,204,164,.9)");
    g.addColorStop(0.38, "rgba(112,91,69,.45)");
    g.addColorStop(0.58, "rgba(235,218,183,.95)");
    g.addColorStop(0.78, "rgba(151,125,91,.55)");
    g.addColorStop(1, "rgba(91,72,55,.2)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 64);
    for (let i = 0; i < 110; i++) {
      const y = Math.random() * 64;
      ctx.fillStyle = `rgba(65,50,37,${Math.random() * 0.22})`;
      ctx.fillRect(0, y, 512, 1 + Math.random() * 2);
    }
    return canvasTexture(c);
  }

  function createGlowTexture() {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 3, 64, 64, 64);
    g.addColorStop(0, "rgba(255,245,205,1)");
    g.addColorStop(0.18, "rgba(255,176,75,.55)");
    g.addColorStop(0.48, "rgba(181,90,255,.13)");
    g.addColorStop(1, "rgba(120,60,180,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  function resize() {
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(viewport);
  resize();

  function animate() {
    requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.05);
    if (!paused) {
      planetObjects.forEach(({ pivot, mesh, spec, angle }) => {
        const nextAngle = angle + spec.speed * delta * 0.22;
        const item = planetObjects.find(p => p.mesh === mesh);
        item.angle = nextAngle;
        pivot.rotation.y = nextAngle;
        mesh.rotation.y += delta * 0.25;
        const cloudLayer = mesh.getObjectByName("earth-cloud-layer");
        if (cloudLayer) cloudLayer.rotation.y += delta * 0.31;
        if (item.moonOrbit) item.moonOrbit.rotation.y += delta * 0.72;
      });
      sun.rotation.y += delta * 0.06;
      stars.rotation.y += delta * 0.0015;
    }
    controls.update();
    renderer.render(scene, camera);
  }
  animate();
  loading?.classList.add("hidden");

  function selectPlanet(index) {
    const data = planetSpecs[index];
    if (!data) return;
    selectedPlanet = index;
    tooltip.textContent = `${data.name} selected · lihat kartu planet di bawah untuk detail`;
    if (typeof window.openPlanet === "function") window.openPlanet(index);
    else {
      const card = document.querySelectorAll(".planet-card")[index];
      card?.click();
    }
  }

  renderer.domElement.addEventListener("click", event => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickable, false);
    if (hits.length) {
      const hit = hits[0].object;
      if (hit.userData.isMoon) {
        tooltip.textContent = "The Moon · Satelit alami Bumi";
        if (typeof window.openMoon === "function") window.openMoon();
      } else {
        selectPlanet(hit.userData.planetIndex);
      }
    }
  });

  document.getElementById("solar3dReset")?.addEventListener("click", () => {
    controls.reset();
    camera.position.set(0, 95, 175);
    controls.target.set(0, 0, 0);
    controls.update();
    tooltip.textContent = "Tampilan di-reset";
  });
  document.getElementById("solar3dPause")?.addEventListener("click", event => {
    paused = !paused;
    event.currentTarget.textContent = paused ? "Resume orbit" : "Pause orbit";
    event.currentTarget.setAttribute("aria-pressed", String(paused));
    tooltip.textContent = paused ? "Orbit dijeda" : "Orbit berjalan";
  });

  window.addEventListener("beforeunload", () => {
    resizeObserver.disconnect();
    renderer.dispose();
  });
}
