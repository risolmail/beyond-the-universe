const planets = [
  {name:"Mercury",type:"Terrestrial planet",order:"01",color:"radial-gradient(circle at 30% 25%,#e7d8c5,#8b8178 48%,#39333c)",glow:"#a69a91",description:"Merkurius adalah planet terkecil di Tata Surya dan yang paling dekat dengan Matahari. Permukaannya dipenuhi kawah, sementara perbedaan suhu siang dan malamnya sangat ekstrem.",distance:"57.9 juta km",year:"88 hari",diameter:"4.879 km",image:'https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia19/pia19216/PIA19216.jpg?fit=clip&w=900&h=900'},
  {name:"Venus",type:"Terrestrial planet",order:"02",color:"radial-gradient(circle at 32% 25%,#fff0bd,#d9a45c 45%,#75472e)",glow:"#d9a45c",description:"Venus memiliki atmosfer sangat tebal yang didominasi karbon dioksida. Efek rumah kaca ekstrem membuatnya menjadi planet terpanas di Tata Surya.",distance:"108.2 juta km",year:"225 hari",diameter:"12.104 km",image:'https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia10/pia10124/jpeg/PIA10124.jpg?fit=clip&w=900&h=900'},
  {name:"Earth",type:"Terrestrial planet",order:"03",color:"radial-gradient(circle at 30% 25%,#9deaff,#2675bd 42%,#12305f)",glow:"#4b9dff",description:"Bumi adalah rumah kita dan satu-satunya planet yang sejauh ini diketahui mendukung kehidupan. Air dalam bentuk cair dan atmosfernya membantu menjaga kondisi yang mendukung kehidupan.",distance:"149.6 juta km",year:"365 hari",diameter:"12.742 km",image:'https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia18/pia18033/PIA18033.jpg?fit=clip&w=900&h=900'},
  {name:"Mars",type:"Terrestrial planet",order:"04",color:"radial-gradient(circle at 30% 25%,#ffc18d,#c45c37 45%,#642a24)",glow:"#e87850",description:"Mars dikenal sebagai Planet Merah karena mineral besi di permukaannya mengalami oksidasi. Para ilmuwan meneliti jejak air masa lalu dan kemungkinan lingkungan yang pernah mendukung kehidupan mikroba.",distance:"227.9 juta km",year:"687 hari",diameter:"6.779 km",image:'https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia00/pia00407/PIA00407.jpg?fit=clip&w=900&h=900'},
  {name:"Jupiter",type:"Gas giant",order:"05",color:"repeating-linear-gradient(170deg,#d9b18c 0 9px,#9b654f 11px 17px,#e8d1aa 20px 27px)",glow:"#d5a47d",description:"Jupiter adalah planet terbesar di Tata Surya. Atmosfernya memiliki pita awan dan badai raksasa, termasuk Great Red Spot yang telah diamati selama berabad-abad.",distance:"778.6 juta km",year:"11,86 tahun",diameter:"139.820 km",image:'https://assets.science.nasa.gov/dynamicimage/assets/science/psd/solar/2023/09/p/i/a/0/PIA04866-1.jpg?crop=faces%2Cfocalpoint&fit=clip&h=2400&w=1920'},
  {name:"Saturn",type:"Gas giant",order:"06",color:"radial-gradient(circle at 30% 25%,#f7e3b6,#c7a477 50%,#80664f)",glow:"#d5b58b",description:"Saturnus terkenal dengan sistem cincinnya yang luas, tersusun terutama dari partikel es, batu, dan debu. Planet ini memiliki banyak bulan, termasuk Titan.",distance:"1,43 miliar km",year:"29,4 tahun",diameter:"116.460 km",image:'https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia21/pia21345/PIA21345.jpg?fit=clip&w=900&h=900'},
  {name:"Uranus",type:"Ice giant",order:"07",color:"radial-gradient(circle at 30% 25%,#d4ffff,#78cbd2 50%,#397d91)",glow:"#83dce5",description:"Uranus adalah raksasa es dengan warna biru kehijauan akibat metana di atmosfernya. Sumbu rotasinya sangat miring, sehingga planet ini tampak berputar hampir menyamping.",distance:"2,87 miliar km",year:"84 tahun",diameter:"50.724 km",image:'https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia18/pia18182/PIA18182.jpg?fit=clip&w=900&h=900'},
  {name:"Neptune",type:"Ice giant",order:"08",color:"radial-gradient(circle at 30% 25%,#8cbaff,#3159ce 48%,#14245e)",glow:"#557aff",description:"Neptunus merupakan planet terjauh dari Matahari. Atmosfernya yang dinamis memiliki angin sangat kencang dan badai besar.",distance:"4,50 miliar km",year:"165 tahun",diameter:"49.244 km",image:'https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia01/pia01492/PIA01492.jpg?fit=clip&w=900&h=900'}
];

const grid = document.getElementById("planetGrid");
const modal = document.getElementById("planetModal");
const modalPlanet = document.getElementById("modalPlanet");

planets.forEach((planet, index) => {
  const card = document.createElement("button");
  card.className = "planet-card";
  card.type = "button";
  card.setAttribute("aria-label", `Lihat informasi planet ${planet.name}`);
  card.innerHTML = `
    <div class="planet-card-top"><span>PLANET / ${planet.order}</span><span>↗</span></div>
    <div class="planet-ball-wrap"><canvas class="planet-card-canvas" data-planet-index="${index}" aria-label="Planet ${planet.name} berputar dalam 3D"></canvas></div>
    <h3 class="planet-name">${planet.name}</h3>
    <span class="planet-type">${planet.type}</span>
    <span class="planet-arrow">↗</span>`;
  card.addEventListener("click", () => openPlanet(index));
  grid.appendChild(card);
});

function openPlanet(index) {
  const p = planets[index];
  playPlanetMusic(index);
  window.showPlanetModal3D?.(index);
  document.getElementById("modalOrder").textContent = `PLANET / ${p.order}`;
  document.getElementById("modalTitle").textContent = p.name;
  document.getElementById("modalDescription").textContent = p.description;
  document.getElementById("modalStats").innerHTML = `
    <div class="modal-stat"><strong>${p.distance}</strong><span>DARI MATAHARI</span></div>
    <div class="modal-stat"><strong>${p.year}</strong><span>PERIODE ORBIT</span></div>
    <div class="modal-stat"><strong>${p.diameter}</strong><span>DIAMETER</span></div>`;
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  document.getElementById("modalClose").focus();
}
function openMoon() {

window.showPlanetModal3D?.("moon");
  document.getElementById("modalOrder").textContent = "NATURAL SATELLITE / 01";
  document.getElementById("modalTitle").textContent = "The Moon";
  document.getElementById("modalDescription").textContent = "Bulan adalah satelit alami Bumi. Permukaannya dipenuhi kawah akibat tumbukan asteroid dan komet. Gravitasi Bulan membantu membentuk pasang surut laut di Bumi, dan Bulan membutuhkan sekitar 27,3 hari untuk mengorbit Bumi relatif terhadap bintang-bintang.";
  document.getElementById("modalStats").innerHTML = `
    <div class="modal-stat"><strong>384.400 km</strong><span>JARAK RATA-RATA DARI BUMI</span></div>
    <div class="modal-stat"><strong>27,3 hari</strong><span>PERIODE ORBIT</span></div>
    <div class="modal-stat"><strong>3.475 km</strong><span>DIAMETER</span></div>`;
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  document.getElementById("modalClose").focus();
}
window.openMoon = openMoon;

function closePlanet() {
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}
document.getElementById("modalClose").addEventListener("click", closePlanet);
modal.addEventListener("click", event => { if (event.target === modal) closePlanet(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closePlanet(); });

const facts = [
  "Cahaya Matahari membutuhkan sekitar 8 menit 20 detik untuk mencapai Bumi.",
  "Satu hari di Venus lebih lama daripada satu tahun Venus.",
  "Jejak kaki astronaut di Bulan dapat bertahan sangat lama karena Bulan tidak memiliki cuaca seperti di Bumi.",
  "Galaksi Bima Sakti diperkirakan memiliki ratusan miliar bintang.",
  "Di ruang angkasa, suara tidak merambat seperti di udara karena hampir tidak ada medium untuk membawanya.",
  "Neutron star sangat padat: materi seukuran gula batu dapat memiliki massa yang sangat besar."
];
let lastFact = -1;
document.getElementById("factButton").addEventListener("click", () => {
  let next;
  do { next = Math.floor(Math.random() * facts.length); } while (facts.length > 1 && next === lastFact);
  lastFact = next;
  document.getElementById("factResult").textContent = "✦ " + facts[next];
});

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});
mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  mainNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

const navLinks = [...document.querySelectorAll(".nav-link")];
const sections = [...document.querySelectorAll("main section[id]")];
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
    }
  });
}, {rootMargin:"-35% 0px -55% 0px"});
sections.forEach(section => observer.observe(section));

/* BEYOND THE UNIVERSE v8 — Cinematic Evolving Soundtrack
   One original continuous soundtrack. Planet selection changes its tone smoothly;
   playback never restarts when moving between planets. */
const cosmicAudio = document.getElementById("cosmicAudio");
const soundButton = document.getElementById("soundToggle");
const soundLabel = document.getElementById("soundLabel");
const soundIcon = document.getElementById("soundIcon");
let soundOn = false;
let currentPlanetIndex = 2;
let audioContext = null;
let audioSource = null;
let audioFilter = null;
let audioGain = null;

const cinematicPlanetProfiles = [
  { name:"Mercury", mood:"The Beginning", cutoff:5200, detune:-8, gain:0.82 },
  { name:"Venus", mood:"Beautiful Mystery", cutoff:7600, detune:3, gain:0.92 },
  { name:"Earth", mood:"Our Home", cutoff:11000, detune:0, gain:1.00 },
  { name:"Mars", mood:"The Exploration", cutoff:6800, detune:-3, gain:1.06 },
  { name:"Jupiter", mood:"The Giant", cutoff:14500, detune:2, gain:1.12 },
  { name:"Saturn", mood:"The Beauty", cutoff:9800, detune:5, gain:0.96 },
  { name:"Uranus", mood:"The Silence", cutoff:4300, detune:8, gain:0.78 },
  { name:"Neptune", mood:"Beyond the Unknown", cutoff:3000, detune:-5, gain:0.72 }
];

function setupCinematicAudio() {
  if (!cosmicAudio) return false;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return false;
  if (!audioContext) {
    audioContext = new AudioContextClass();
    audioSource = audioContext.createMediaElementSource(cosmicAudio);
    audioFilter = audioContext.createBiquadFilter();
    audioGain = audioContext.createGain();
    audioFilter.type = "lowpass";
    audioFilter.frequency.value = cinematicPlanetProfiles[currentPlanetIndex].cutoff;
    audioFilter.Q.value = 0.35;
    audioGain.gain.value = 0.9;
    audioSource.connect(audioFilter);
    audioFilter.connect(audioGain);
    audioGain.connect(audioContext.destination);
  }
  return true;
}

async function enableCinematicSound() {
  if (!setupCinematicAudio()) {
    if (soundLabel) soundLabel.textContent = "Audio tidak didukung";
    return;
  }
  try {
    if (audioContext.state === "suspended") await audioContext.resume();
    await cosmicAudio.play();
    soundOn = true;
    if (soundButton) soundButton.setAttribute("aria-pressed", "true");
    if (soundIcon) soundIcon.textContent = "♫";
    updateCinematicPlanet(currentPlanetIndex, true);
  } catch (error) {
    soundOn = false;
    if (soundLabel) soundLabel.textContent = "Klik Sound untuk memutar";
    if (soundButton) soundButton.setAttribute("aria-pressed", "false");
  }
}

function disableCinematicSound() {
  soundOn = false;
  if (cosmicAudio) cosmicAudio.pause();
  if (soundButton) soundButton.setAttribute("aria-pressed", "false");
  if (soundIcon) soundIcon.textContent = "♪";
  if (soundLabel) soundLabel.textContent = "Sound off";
}

function updateCinematicPlanet(index, initial=false) {
  currentPlanetIndex = Math.max(0, Math.min(7, index));
  const profile = cinematicPlanetProfiles[currentPlanetIndex];
  if (soundLabel) soundLabel.textContent = soundOn ? `${profile.name} · ${profile.mood}` : "Sound off · klik untuk aktifkan";
  if (!soundOn || !setupCinematicAudio()) return;

  const now = audioContext.currentTime;
  const transition = initial ? 0.8 : 4.5;
  audioFilter.frequency.cancelScheduledValues(now);
  audioFilter.frequency.setTargetAtTime(profile.cutoff, now, transition / 3);
  audioGain.gain.cancelScheduledValues(now);
  audioGain.gain.setTargetAtTime(profile.gain, now, transition / 3);
  // The original soundtrack keeps playing continuously; only its sonic color evolves.
}

soundButton?.addEventListener("click", () => {
  if (soundOn) disableCinematicSound();
  else enableCinematicSound();
});

function playPlanetMusic(index) {
  updateCinematicPlanet(index);
}
window.playPlanetMusic = playPlanetMusic;
