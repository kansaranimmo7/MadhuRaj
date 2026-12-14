/* =====================================================================
   2nd ANNIVERSARY SURPRISE  —  EDIT EVERYTHING FROM THIS CONFIG
   ===================================================================== */
const CONFIG = {
  startDate: "2024-12-15",                 // YYYY-MM-DD  (day counter uses this)
  video: "videos/anniversary-video.mp4",
  music: "audio/tum-ho-to.mp3",
  musicVolume: 0.6,

  // ----- QUIZ: "answer" is the index (0-3) of the correct option -----
  quiz: [
    { question: "Shaadi se pehle kitni baar mile?", options: ["1", "2", "3", "4"], answer: 1 },
    { question: "Favourite colour?", options: ["Black", "Red", "White", "Blue"], answer: 2 },
    { question: "Meri favourite festival?", options: ["Diwali", "Navratri", "Chhath", "Karvachauth"], answer: 2 },
    { question: "Favourite place?", options: ["Pahad", "River", "Garden"], answer: 0 },
    { question: "Pehli baar apni baat kab hui thi?", options: ["9", "10", "11", "12"], answer: 3 }
  ],
  wrongMessages: [
    "Oops! Not quite… think harder, my love 🙈",
    "Hehe, wrong one! Try again 💕",
    "Aww, you can do better than that 😘",
    "Hmm… did you forget us already? 🥺",
    "Nope! But I still love you 😜"
  ],
  rightMessages: ["Yesss! That’s my love ❤️", "Correct! You remember us 💖", "Perfect! Knew you would 🥰"],

  // ----- GALLERY (photo1 & photo2 are your real photos; missing ones fall back to them) -----
  photos: [
    { src: "images/photo4.jpg", caption: "Just us", date: "Dec 2024" },
    { src: "images/photo10.jpg", caption: "Dancing with you" },
    { src: "images/photo12.jpg", caption: "Our favourite place" },
    { src: "images/photo8.jpg", caption: "Laughing again" },
    { src: "images/photo7.jpg", caption: "Another adventure" },
    { src: "images/photo6.jpg", caption: "Cozy evenings" },
    { src: "images/photo3.jpg", caption: "Celebrating us" },
    { src: "images/photo2.jpg", caption: "Still falling" }
  ],
  slideshowMs: 3500,

  // ----- TIMELINE -----
  timeline: [
    { date: "15 Dec 2024", title: "Where it all began", src: "images/photo1.jpg" },
    { title: "Our first celebration",  src: "images/photo2.jpg" },
    { title: "Little adventures",  src: "images/photo4.jpg" },
    { title: "One beautiful year",  src: "images/photo7.jpg" },
    { title: "Two years together", text: "And this is just the beginning…", src: "images/photo8.jpg" }
  ],

  // ----- FINAL LETTER -----
  letter: [
    "Two years, countless memories, and a thousand reasons to smile.",
    "Here’s to everything we’ve shared and all the beautiful moments waiting ahead.",
    "And this is just the beginning…"
  ]
};

/* =====================================================================
   HELPERS
   ===================================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const isMobile = matchMedia("(max-width:768px)").matches || /Mobi|Android/i.test(navigator.userAgent);
const PLACEHOLDER = "data:image/svg+xml;utf8," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500"><rect width="400" height="500" fill="#f3d6dc"/><text x="200" y="270" font-size="120" text-anchor="middle" fill="#e0607e">❤</text></svg>');

// Loads an image; if missing, falls back to photo1/photo2, then to a heart placeholder.
function setImg(img, src, i = 0) {
  img.onerror = () => {
    img.onerror = () => { img.onerror = null; img.src = PLACEHOLDER; };
    img.src = `images/photo${(i % 2) + 1}.jpg`;
  };
  img.src = src;
}
let toastTimer;
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("on");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("on"), 3800);
}

/* =====================================================================
   BACKGROUND FLOATING HEARTS & PETALS
   ===================================================================== */
(function buildFx() {
  const fx = $("#fx"), n = isMobile ? 12 : 22;
  for (let i = 0; i < n; i++) {
    const el = document.createElement("i");
    if (i % 3) { el.className = "p"; el.style.transform = `scale(${0.6 + Math.random() * 0.8})`; }
    else { el.className = "h"; el.textContent = "❤"; el.style.fontSize = 10 + Math.random() * 16 + "px"; }
    el.style.left = Math.random() * 100 + "%";
    el.style.setProperty("--dx", (Math.random() * 160 - 80) + "px");
    el.style.setProperty("--rot", (Math.random() * 540 - 270) + "deg");
    el.style.animationDuration = 12 + Math.random() * 14 + "s";
    el.style.animationDelay = -Math.random() * 26 + "s";
    fx.appendChild(el);
  }
})();

/* =====================================================================
   MUSIC SYSTEM  (one persistent track + smooth ducking for video audio)
   ===================================================================== */
const Music = (() => {
  const el = $("#bgm"), btn = $("#musicBtn");
  let wanted = false, broken = false, warned = false, started = false, ducked = false;
  el.src = CONFIG.music; el.volume = 0;
  const ui = () => btn.classList.toggle("playing", wanted && !ducked && !broken);
  const warn = () => { if (!warned) { warned = true; toast(`Add your song at ${CONFIG.music}`); } };
  // overwrite:true kills any fade still running, so a quick pause/play can't be undone by a stale fade
  const fadeTo = (v, d = 1.2, cb) => gsap.to(el, { volume: v, duration: d, overwrite: true, onComplete: cb });
  const play = () => el.play().catch(() => { if (broken) warn(); });
  el.addEventListener("error", () => { broken = true; ui(); if (wanted) warn(); });
  return {
    start() {                                   // called by the first "Open" click only
      btn.classList.add("show");
      if (started) return;                      // later restarts must not override a pause chosen by the user
      started = true; wanted = true; ui();
      el.play().then(() => { if (wanted && !ducked) fadeTo(CONFIG.musicVolume); })
        .catch(() => setTimeout(() => { if (broken) warn(); }, 400));
    },
    toggle() {
      if (broken) warn();
      if (wanted) { wanted = false; ui(); fadeTo(0, .5, () => el.pause()); }
      else { wanted = true; ui(); if (!ducked) { play(); fadeTo(CONFIG.musicVolume, .8); } }   // never play over the video
    },
    duck() { ducked = true; ui(); if (wanted) fadeTo(0, .8, () => el.pause()); },            // video starts
    restore() { ducked = false; ui(); if (wanted) { play(); fadeTo(CONFIG.musicVolume, 1.4); } } // video stops
  };
})();
$("#musicBtn").addEventListener("click", () => Music.toggle());

/* =====================================================================
   SCREEN MANAGER
   ===================================================================== */
let cur = 0, switching = false;
const hooks = {};
function show(n) {
  if (switching) return;            // ignore double-clicks while a transition is running
  switching = true;
  const next = $("#s" + n), prev = cur ? $("#s" + cur) : null;
  const leaving = cur;
  const enter = () => {
    next.style.display = "flex"; next.scrollTop = 0; cur = n; switching = false;
    gsap.fromTo(next, { opacity: 0, scale: 0.985 }, { opacity: 1, scale: 1, duration: 0.9, ease: "power2.out" });
    hooks[n] && hooks[n]();
  };
  if (leaving === 1 && n !== 1) Scene3D.setActive(false);
  if (leaving === 5) Video.leave();
  if (leaving === 6) Gallery.stopAuto();
  if (prev) gsap.to(prev, { opacity: 0, duration: 0.5, onComplete: () => { prev.style.display = "none"; enter(); } });
  else enter();
}

/* =====================================================================
   SCREEN 1 : THREE.JS WELCOME
   ===================================================================== */
const Scene3D = (() => {
  const noop = { open: cb => cb && cb(), reset() { }, setActive() { } };
  if (!window.THREE) return noop;
  const canvas = $("#three");
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, alpha: true }); }
  catch (e) { return noop; }

  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x2a0510, 0.03);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);

  // Lights
  scene.add(new THREE.AmbientLight(0xffc9d6, 0.6));
  const key = new THREE.SpotLight(0xffe0a8, 2.4, 45, Math.PI / 5, 0.6, 1);
  key.position.set(-5, 10, 6); key.castShadow = true; key.shadow.bias = -0.0005;
  key.shadow.mapSize.set(isMobile ? 512 : 1024, isMobile ? 512 : 1024);
  scene.add(key); scene.add(key.target);
  const rim = new THREE.PointLight(0xff5c8a, 1.8, 30); rim.position.set(6, 3, -4); scene.add(rim);
  const fill = new THREE.PointLight(0xe8c982, 0.8, 30); fill.position.set(-6, 2, 5); scene.add(fill);
  const inner = new THREE.PointLight(0xffd7a0, 0, 14); inner.position.set(0, 1.8, 0); scene.add(inner);

  // Floor (shadow catcher) + soft glow pool
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.5 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  function glowTex(color) {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, color); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
  }
  const pool = new THREE.Mesh(new THREE.CircleGeometry(4.5, 40),
    new THREE.MeshBasicMaterial({ map: glowTex("rgba(255,90,130,.55)"), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.y = 0.01; scene.add(pool);

  // Gift box
  const gift = new THREE.Group(); scene.add(gift);
  const matBox = new THREE.MeshStandardMaterial({ color: 0x8a1736, roughness: 0.35, metalness: 0.25 });
  const matGold = new THREE.MeshStandardMaterial({ color: 0xe8c982, roughness: 0.25, metalness: 0.85 });
  const add = (parent, geo, mat, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
  };
  add(gift, new THREE.BoxGeometry(2, 1.5, 2), matBox, 0, 0.75, 0);
  add(gift, new THREE.BoxGeometry(0.4, 1.52, 2.02), matGold, 0, 0.75, 0);
  add(gift, new THREE.BoxGeometry(2.02, 1.52, 0.4), matGold, 0, 0.75, 0);
  const lid = new THREE.Group(); lid.position.y = 1.7; gift.add(lid);
  add(lid, new THREE.BoxGeometry(2.25, 0.4, 2.25), matBox);
  add(lid, new THREE.BoxGeometry(0.4, 0.42, 2.27), matGold);
  add(lid, new THREE.BoxGeometry(2.27, 0.42, 0.4), matGold);
  const loop = new THREE.TorusGeometry(0.32, 0.09, 12, 30);
  const l1 = add(lid, loop, matGold, -0.34, 0.4, 0); l1.rotation.z = 0.7; l1.scale.set(1, 1.3, 1);
  const l2 = add(lid, loop, matGold, 0.34, 0.4, 0); l2.rotation.z = -0.7; l2.scale.set(1, 1.3, 1);
  add(lid, new THREE.SphereGeometry(0.17, 16, 16), matGold, 0, 0.32, 0);

  // Heart that rises out of the box
  const hs = new THREE.Shape();
  hs.moveTo(0, -1); hs.bezierCurveTo(-0.2, -0.8, -1.2, -0.2, -1.2, 0.4);
  hs.bezierCurveTo(-1.2, 1.1, -0.3, 1.3, 0, 0.7);
  hs.bezierCurveTo(0.3, 1.3, 1.2, 1.1, 1.2, 0.4);
  hs.bezierCurveTo(1.2, -0.2, 0.2, -0.8, 0, -1);
  const hg = new THREE.ExtrudeGeometry(hs, { depth: 0.4, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 4, curveSegments: 20 });
  hg.center();
  const heart = new THREE.Mesh(hg, new THREE.MeshStandardMaterial({ color: 0xff3d6e, emissive: 0xff1a55, emissiveIntensity: 0.7, roughness: 0.25, metalness: 0.2 }));
  heart.castShadow = true;
  const heartRig = new THREE.Group(); heartRig.add(heart);   // GSAP animates the rig; the mesh only spins/pulses
  heartRig.visible = false; heartRig.scale.setScalar(0.001); heartRig.position.y = 1.2; scene.add(heartRig);
  const heartGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,70,120,1)"), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  heartGlow.scale.set(9, 9, 1); heartGlow.position.y = 1.2; scene.add(heartGlow);
  const HS = 0.95;

  // Glowing particles
  const PN = isMobile ? 90 : 190, pPos = new Float32Array(PN * 3), pSpd = [];
  for (let i = 0; i < PN; i++) {
    pPos.set([Math.random() * 22 - 11, Math.random() * 9, Math.random() * 14 - 8], i * 3);
    pSpd.push(0.15 + Math.random() * 0.4);
  }
  const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  scene.add(new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.28, map: glowTex("rgba(255,225,160,1)"), color: 0xffe0a0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })));

  // Rose petals
  const ps = new THREE.Shape();
  ps.moveTo(0, 0); ps.bezierCurveTo(0.28, 0.12, 0.34, 0.6, 0, 0.78); ps.bezierCurveTo(-0.34, 0.6, -0.28, 0.12, 0, 0);
  const petalGeo = new THREE.ShapeGeometry(ps); petalGeo.center();
  const petalCols = [0xf7a3b8, 0xe0607e, 0xc72c55, 0xffc2d1];
  const petals = [];
  for (let i = 0; i < (isMobile ? 22 : 42); i++) {
    const m = new THREE.Mesh(petalGeo, new THREE.MeshStandardMaterial({ color: petalCols[i % 4], side: THREE.DoubleSide, roughness: 0.6 }));
    m.scale.setScalar(0.5 + Math.random() * 0.6);
    m.position.set(Math.random() * 16 - 8, Math.random() * 10, Math.random() * 10 - 6);
    m.userData = { vy: 0.3 + Math.random() * 0.5, sw: 0.6 + Math.random() * 1.2, ph: Math.random() * 6.28, rx: Math.random() * 1.5, rz: Math.random() * 1.5 };
    petals.push(m); scene.add(m);
  }

  // Loop / camera
  const st = { z: 9.5, y: 2.6, look: 1, sway: 1.5 };
  let fit = 1, active = false, opened = false, t = 0, raf = 0;
  const clock = new THREE.Clock();

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    fit = w / h < 0.7 ? 1.7 : w / h < 1.1 ? 1.3 : 1;
    camera.updateProjectionMatrix();
  }
  addEventListener("resize", resize);

  function tick() {
    if (!active) return;
    raf = requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.05); t += dt;
    camera.position.set(Math.sin(t * 0.35) * st.sway, st.y + Math.sin(t * 0.5) * 0.2, st.z * fit);
    camera.lookAt(0, st.look, 0);
    gift.rotation.y = t * 0.3; gift.position.y = Math.sin(t * 1.2) * 0.05;
    if (heartRig.visible) { heart.rotation.y = t * 1.3; heart.scale.setScalar(1 + Math.sin(t * 5) * 0.04); heartGlow.position.y = heartRig.position.y; }
    for (let i = 0; i < PN; i++) { pPos[i * 3 + 1] += pSpd[i] * dt; if (pPos[i * 3 + 1] > 9) pPos[i * 3 + 1] = 0; }
    pGeo.attributes.position.needsUpdate = true;
    petals.forEach(p => {
      const d = p.userData;
      p.position.y -= d.vy * dt; p.position.x += Math.sin(t * d.sw + d.ph) * 0.4 * dt;
      p.rotation.x += d.rx * dt; p.rotation.z += d.rz * dt;
      if (p.position.y < 0.05) { p.position.y = 9 + Math.random() * 2; p.position.x = Math.random() * 16 - 8; }
    });
    renderer.render(scene, camera);
  }

  return {
    setActive(v) { if (v && !active) { active = true; resize(); clock.getDelta(); tick(); } else if (!v) { active = false; cancelAnimationFrame(raf); } },
    open(cb) {
      if (opened) return; opened = true; heartRig.visible = true;
      const tl = gsap.timeline({ onComplete: cb });
      tl.to(st, { z: 7.5, y: 3.2, duration: 1.1, ease: "power2.inOut" }, 0)
        .to(lid.position, { y: 6, x: -1.8, duration: 1.2, ease: "power3.out" }, 0.2)
        .to(lid.rotation, { z: 0.9, x: 0.5, duration: 1.2, ease: "power3.out" }, 0.2)
        .to(inner, { intensity: 7, duration: 0.8 }, 0.3)
        .to(heartRig.scale, { x: HS, y: HS, z: HS, duration: 1.2, ease: "elastic.out(1,.55)" }, 0.6)
        .to(heartRig.position, { y: 3.4, duration: 1.3, ease: "power2.out" }, 0.6)
        .to(heartGlow.material, { opacity: 0.9, duration: 0.9 }, 0.8)
        .to(st, { look: 3.2, duration: 1 }, 0.8)
        .to(st, { z: 3.4, duration: 1.3, ease: "power3.in" }, 1.7)
        .to("#flash", { opacity: 1, duration: 0.7, ease: "power2.in" }, 2.2);
    },
    reset() {
      opened = false; lid.position.set(0, 1.7, 0); lid.rotation.set(0, 0, 0);
      heartRig.visible = false; heartRig.scale.setScalar(0.001); heartRig.position.y = 1.2;
      heartGlow.material.opacity = 0; inner.intensity = 0;
      st.z = 9.5; st.y = 2.6; st.look = 1;
    }
  };
})();

hooks[1] = () => {
  Scene3D.reset(); Scene3D.setActive(true);
  gsap.from(".hero-title", { y: -40, opacity: 0, duration: 1.4, ease: "power3.out", delay: 0.3 });
  gsap.from(".hero-sub", { opacity: 0, duration: 1.4, delay: 0.9 });
  gsap.from("#openBtn", { y: 40, opacity: 0, duration: 1.2, delay: 1.3, ease: "power3.out" });
};
$("#openBtn").addEventListener("click", () => {
  const b = $("#openBtn"); if (b.disabled) return; b.disabled = true;
  Music.start();
  gsap.to(b, { opacity: 0, y: 20, duration: 0.5 });
  gsap.to(".ui1-top", { opacity: 0, duration: 0.8 });
  Scene3D.open(() => { show(2); gsap.to("#flash", { opacity: 0, duration: 1.2, delay: 0.3 }); b.disabled = false; gsap.set(b, { clearProps: "all" }); gsap.set(".ui1-top", { clearProps: "all" }); });
});

/* =====================================================================
   SCREEN 2 : DATE + DAY COUNTER
   ===================================================================== */
hooks[2] = () => {
  const [y, m, d] = CONFIG.startDate.split("-").map(Number);
  const start = new Date(y, m - 1, d), n = new Date(), today = new Date(n.getFullYear(), n.getMonth(), n.getDate());
  const days = Math.max(0, Math.round((today - start) / 864e5));
  $("#d-date").textContent = start.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }).toUpperCase();
  const box = { v: 0 }, out = $("#dayCount");
  out.textContent = "0";
  gsap.timeline()
    .from("#d-kicker", { opacity: 0, y: 20, duration: 1 })
    .from("#d-date", { opacity: 0, scale: 0.85, letterSpacing: "0.4em", duration: 1.6, ease: "power3.out" }, "-=.4")
    .from("#d-quote", { opacity: 0, duration: 1.2 }, "-=.6")
    .from("#d-counter", { opacity: 0, y: 30, duration: 1 }, "-=.4")
    .to(box, { v: days, duration: 2.4, ease: "power2.out", onUpdate: () => out.textContent = Math.round(box.v).toLocaleString() }, "-=.2")
    .from("#s2Next", { opacity: 0, y: 20, duration: 0.8 }, "-=1");
};
$("#s2Next").addEventListener("click", () => show(3));

/* =====================================================================
   SCREEN 3 : QUIZ
   ===================================================================== */
const Quiz = (() => {
  let qi = 0, solved = false;
  const N = CONFIG.quiz.length;
  const dots = $("#qDots");
  function render() {
    solved = false;
    const q = CONFIG.quiz[qi];
    $("#qNum").textContent = `QUESTION ${qi + 1} OF ${N}`;
    $("#qText").textContent = q.question;
    $("#qFill").style.width = (qi / N * 100) + "%";
    dots.innerHTML = CONFIG.quiz.map((_, i) => `<i class="${i < qi ? "done" : i === qi ? "now" : ""}"></i>`).join("");
    $("#qMsg").textContent = "";
    $("#qNext").style.visibility = "hidden";
    const box = $("#qOptions"); box.innerHTML = "";
    q.options.forEach((txt, i) => {
      const b = document.createElement("button"); b.className = "q-opt";
      b.innerHTML = `<b>${"ABCD"[i]}</b><span></span>`; b.lastChild.textContent = txt;
      b.addEventListener("click", () => pick(b, i)); box.appendChild(b);
    });
    gsap.from("#qText,.q-opt", { opacity: 0, y: 24, stagger: 0.08, duration: 0.6, ease: "power2.out", clearProps: "opacity" });
  }
  function pick(btn, i) {
    if (solved) return;
    const q = CONFIG.quiz[qi], msg = $("#qMsg");
    if (i === q.answer) {
      solved = true; btn.classList.add("correct");
      $$(".q-opt").forEach(o => o.disabled = true);
      msg.textContent = CONFIG.rightMessages[Math.floor(Math.random() * CONFIG.rightMessages.length)];
      gsap.fromTo(msg, { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: "back.out(2)" });
      gsap.to("#qFill", { width: ((qi + 1) / N * 100) + "%", duration: 0.6 });
      $$("#qDots i")[qi].className = "done";
      $("#qNext").textContent = qi === N - 1 ? "UNLOCK THE SURPRISE ❤️" : "NEXT QUESTION";
      $("#qNext").style.visibility = "visible";
      gsap.from("#qNext", { opacity: 0, y: 16, duration: 0.5 });
    } else {
      btn.classList.add("wrong");
      msg.textContent = CONFIG.wrongMessages[Math.floor(Math.random() * CONFIG.wrongMessages.length)];
      gsap.fromTo(btn, { x: -10 }, { x: 0, duration: 0.6, ease: "elastic.out(1.5,.25)" });
      gsap.fromTo(msg, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 });
      setTimeout(() => btn.classList.remove("wrong"), 900);
    }
  }
  $("#qNext").addEventListener("click", () => { if (!solved) return; if (qi < N - 1) { qi++; render(); } else show(4); });
  return { start() { qi = 0; render(); } };
})();
hooks[3] = () => Quiz.start();

/* =====================================================================
   SCREEN 4 : SECRET REVEAL + GIFT
   ===================================================================== */
let giftOpened = false;
hooks[4] = () => {
  giftOpened = false;
  gsap.set(".glid", { clearProps: "all" }); gsap.set(".gbeam", { clearProps: "all" });
  $("#gift").classList.remove("idle");
  gsap.timeline()
    .fromTo("#bigHeart", { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.6, ease: "elastic.out(1,.5)", delay: 0.3 })
    .fromTo("#unlockTitle", { opacity: 0, letterSpacing: "0.04em" }, { opacity: 1, letterSpacing: "0.16em", duration: 1.6, ease: "power2.out" }, "-=.4")
    .fromTo("#gift", { opacity: 0, y: 50, scale: 0.7 }, { opacity: 1, y: 0, scale: 1, duration: 1.2, ease: "back.out(1.6)" }, "-=.6")
    .to("#tapHint", { opacity: 1, duration: 1 }, "-=.3")
    .add(() => $("#gift").classList.add("idle"));
};
function openGift() {
  if (giftOpened) return; giftOpened = true;
  const g = $("#gift"); g.classList.remove("idle");
  gsap.set(g, { rotation: 0 });
  gsap.to("#tapHint", { opacity: 0, duration: 0.3 });
  const r = g.getBoundingClientRect();
  gsap.timeline()
    .to(".glid", { y: -150, x: -40, rotation: -22, opacity: 0, duration: 1, ease: "power3.out" })
    .to(".gbeam", { opacity: 1, scale: 40, duration: 1.1, ease: "power2.out" }, 0.1)
    .add(() => {
      for (let i = 0; i < 22; i++) {
        const h = document.createElement("span"); h.className = "burst"; h.textContent = "❤";
        h.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + 40}px;position:fixed;font-size:${12 + Math.random() * 20}px`;
        document.body.appendChild(h);
        gsap.to(h, { x: (Math.random() - 0.5) * 420, y: -120 - Math.random() * 320, rotation: Math.random() * 90 - 45, opacity: 0, duration: 1.6 + Math.random(), ease: "power2.out", onComplete: () => h.remove() });
      }
    }, 0.3)
    .to("#s4", { opacity: 0, duration: 0.9, delay: 1.2, onComplete: () => { $("#s4").style.display = "none"; cur = 4; show(5); } });
}
$("#gift").addEventListener("click", openGift);
$("#gift").addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") openGift(); });

/* =====================================================================
   SCREEN 5 : VIDEO
   ===================================================================== */
const Video = (() => {
  const v = $("#video"), frame = $(".frame-in"), big = $("#vBig"), play = $("#vPlay"), seek = $("#vSeek"), time = $("#vTime");
  let loaded = false, failed = false, ducked = false;
  const fmt = s => isFinite(s) ? Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0") : "0:00";
  const upd = () => { const p = !v.paused; play.textContent = p ? "❚❚" : "▶"; big.classList.toggle("hide", p); };
  const duck = () => { if (!ducked) { ducked = true; Music.duck(); } };
  const restore = () => { if (ducked) { ducked = false; Music.restore(); } };

  v.addEventListener("play", () => { duck(); upd(); });
  v.addEventListener("pause", () => { upd(); if (!v.ended) restore(); });
  v.addEventListener("ended", () => { upd(); restore(); gsap.to("#vFrame", { scale: 0.96, opacity: 0.6, duration: 1, onComplete: () => show(6) }); });
  v.addEventListener("timeupdate", () => { if (v.duration) seek.value = v.currentTime / v.duration * 1000; time.textContent = fmt(v.currentTime); });
  v.addEventListener("error", () => { failed = true; frame.classList.add("broken"); });
  seek.addEventListener("input", () => { if (v.duration) v.currentTime = seek.value / 1000 * v.duration; });
  const toggle = () => { if (v.paused) v.play().catch(() => { }); else v.pause(); };
  big.addEventListener("click", toggle); play.addEventListener("click", toggle); v.addEventListener("click", toggle);
  $("#vMute").addEventListener("click", () => { v.muted = !v.muted; $("#vMute").textContent = v.muted ? "🔇" : "🔊"; });
  $("#vFull").addEventListener("click", () => {
    const f = $("#vFrame");
    if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else if (f.requestFullscreen) f.requestFullscreen().catch(() => { });
    else if (f.webkitRequestFullscreen) f.webkitRequestFullscreen();
    else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
  });
  return {
    enter() {
      frame.classList.toggle("broken", failed);
      if (!loaded) { loaded = true; v.src = CONFIG.video; }
      v.currentTime = 0; v.muted = false; $("#vMute").textContent = "🔊"; upd();
    },
    leave() { if (!v.paused) v.pause(); restore(); if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); },
    reset() { gsap.set("#vFrame", { clearProps: "scale,opacity" }); }
  };
})();
hooks[5] = () => {
  Video.reset(); Video.enter();
  gsap.timeline()
    .from("#s5 .title", { opacity: 0, y: -30, duration: 1.2, ease: "power3.out" })
    .fromTo("#vFrame", { opacity: 0, y: 70, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 1.5, ease: "power3.out" }, "-=.6")
    .from("#s5 .quote", { opacity: 0, duration: 1 }, "-=.5")
    .from("#vSkip", { opacity: 0, duration: 0.8 }, "-=.4");
};
$("#vSkip").addEventListener("click", () => show(6));

/* =====================================================================
   SCREEN 6 : GALLERY + LIGHTBOX
   ===================================================================== */
const Gallery = (() => {
  const P = CONFIG.photos, N = P.length;
  let i = 0, timer = null, busy = false;
  const fImg = $("#fImg"), sL = $("#sideL img"), sR = $("#sideR img");
  const wrap = n => (n + N) % N;

  function fill(idx) {
    setImg(fImg, P[idx].src, idx); $("#fCap").textContent = P[idx].caption || ""; $("#fDate").textContent = P[idx].date || "";
    setImg(sL, P[wrap(idx - 1)].src, wrap(idx - 1)); setImg(sR, P[wrap(idx + 1)].src, wrap(idx + 1));
    $$(".thumb").forEach((t, k) => t.classList.toggle("on", k === idx));
  }
  function go(n, dir = 1) {
    if (busy) return; busy = true; n = wrap(n);
    gsap.timeline({ onComplete: () => busy = false })
      .to("#feature", { opacity: 0, scale: 0.9, x: -40 * dir, rotation: -5 * dir, duration: 0.4, ease: "power2.in" })
      .add(() => { i = n; fill(i); })
      .fromTo("#feature", { opacity: 0, scale: 1.12, x: 40 * dir, rotation: 4 * dir }, { opacity: 1, scale: 1, x: 0, rotation: -1.5, duration: 0.7, ease: "power3.out" });
  }
  function startAuto() { stopAuto(); $("#gAuto").classList.add("on"); $("#gAuto").textContent = "❚❚ Slideshow"; timer = setInterval(() => go(i + 1), CONFIG.slideshowMs); }
  function stopAuto() { clearInterval(timer); timer = null; const b = $("#gAuto"); b.classList.remove("on"); b.textContent = "▶ Slideshow"; }

  // thumbs
  const th = $("#thumbs");
  P.forEach((p, k) => {
    const b = document.createElement("button"); b.className = "thumb"; b.setAttribute("aria-label", "Photo " + (k + 1));
    const im = document.createElement("img"); im.alt = ""; setImg(im, p.src, k); b.appendChild(im);
    b.addEventListener("click", () => { stopAuto(); go(k, k > i ? 1 : -1); }); th.appendChild(b);
  });

  $("#gPrev").addEventListener("click", () => { stopAuto(); go(i - 1, -1); });
  $("#gNext").addEventListener("click", () => { stopAuto(); go(i + 1, 1); });
  $("#gAuto").addEventListener("click", () => timer ? stopAuto() : startAuto());
  $("#sideL").addEventListener("click", () => { stopAuto(); go(i - 1, -1); });
  $("#sideR").addEventListener("click", () => { stopAuto(); go(i + 1, 1); });
  $("#feature").addEventListener("click", () => Lightbox.open(i));

  return {
    enter() { i = 0; fill(0); },
    stopAuto, get index() { return i; }, set(n) { i = wrap(n); fill(i); }
  };
})();

const Lightbox = (() => {
  const lb = $("#lb"), P = CONFIG.photos, N = P.length; let i = 0;
  function render(dir = 0) {
    setImg($("#lbImg"), P[i].src, i); $("#lbCap").textContent = P[i].caption || ""; $("#lbDate").textContent = P[i].date || "";
    gsap.fromTo(".lb-card", { opacity: 0, scale: 0.9, x: 30 * dir }, { opacity: 1, scale: 1, x: 0, duration: 0.5, ease: "power3.out" });
  }
  const open = n => { Gallery.stopAuto(); i = n; lb.classList.add("on"); lb.setAttribute("aria-hidden", "false"); render(); };
  const close = () => { lb.classList.remove("on"); lb.setAttribute("aria-hidden", "true"); Gallery.set(i); };
  const step = d => { i = (i + d + N) % N; render(d); };
  $("#lbClose").addEventListener("click", close);
  $("#lbPrev").addEventListener("click", () => step(-1));
  $("#lbNext").addEventListener("click", () => step(1));
  lb.addEventListener("click", e => { if (e.target === lb) close(); });
  addEventListener("keydown", e => {
    if (!lb.classList.contains("on")) return;
    if (e.key === "Escape") close(); if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1);
  });
  return { open };
})();

hooks[6] = () => {
  Gallery.enter();
  gsap.timeline()
    .from("#s6 .title", { opacity: 0, y: -30, duration: 1.1, ease: "power3.out" })
    .from("#feature", { opacity: 0, scale: 0.8, rotation: -8, duration: 1.2, ease: "back.out(1.4)" }, "-=.5")
    .from(".side", { opacity: 0, x: (k) => k ? 80 : -80, duration: 1, stagger: 0.15, clearProps: "transform" }, "-=.7")
    .from(".thumb", { opacity: 0, y: 30, stagger: 0.06, duration: 0.5, clearProps: "opacity,transform" }, "-=.6")
    .from("#s6 .g-controls,#s6Next", { opacity: 0, duration: 0.8 }, "-=.3");
};
$("#s6Next").addEventListener("click", () => show(7));

/* =====================================================================
   SCREEN 7 : TIMELINE
   ===================================================================== */
(function buildTimeline() {
  const tl = $("#tl");
  CONFIG.timeline.forEach((m, k) => {
    const item = document.createElement("div"); item.className = "tl-item";
    item.innerHTML = `<i class="tl-dot"></i><div class="tl-card"><img alt=""><span class="tl-date"></span><h4></h4><p></p></div>`;
    setImg($("img", item), m.src, k);
    $(".tl-date", item).textContent = m.date; $("h4", item).textContent = m.title; $("p", item).textContent = m.text;
    tl.appendChild(item);
  });
})();
let tlObs, tlProg = null;
hooks[7] = () => {
  const s7 = $("#s7"), items = $$(".tl-item"), fill = $("#tlFill"), tl = $("#tl");
  gsap.from("#s7 .title", { opacity: 0, y: -30, duration: 1.1 });
  gsap.set(items, { opacity: 0, y: 40 });
  if (tlObs) tlObs.disconnect();
  tlObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { gsap.to(e.target, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" }); tlObs.unobserve(e.target); }
  }), { root: s7, threshold: 0.2 });
  items.forEach(it => tlObs.observe(it));
  const prog = () => {
    const r = tl.getBoundingClientRect(), p = (innerHeight * 0.6 - r.top) / r.height;
    fill.style.height = Math.max(0, Math.min(1, p)) * 100 + "%";
  };
  s7.onscroll = prog; removeEventListener("resize", tlProg); tlProg = prog; addEventListener("resize", prog); prog();
};
$("#s7Next").addEventListener("click", () => show(8));

/* =====================================================================
   SCREEN 8 : LOVE LETTER
   ===================================================================== */
(function buildLetter() {
  const box = $("#letterText");
  CONFIG.letter.forEach(t => { const p = document.createElement("p"); p.textContent = t; box.appendChild(p); });
})();
hooks[8] = () => {
  const ps = $$("#letterText p");
  gsap.set(ps, { opacity: 0, y: 24 }); gsap.set("#finalHeart", { opacity: 0, scale: 0.3 });
  $("#restartBtn").style.visibility = "hidden";
  const tl = gsap.timeline({ delay: 0.6 });
  ps.forEach(p => tl.to(p, { opacity: 1, y: 0, duration: 1.8, ease: "power2.out" }, "+=1.1"));
  tl.to("#finalHeart", { opacity: 1, scale: 1, duration: 1.6, ease: "elastic.out(1,.5)" }, "+=.3")
    .set("#restartBtn", { visibility: "visible" })
    .from("#restartBtn", { opacity: 0, y: 20, duration: 0.9 });
};
$("#restartBtn").addEventListener("click", () => {
  gsap.set("#flash", { opacity: 0 });
  show(1); // hooks[1] resets the 3D scene; music keeps playing
});

/* =====================================================================
   LOADING SCREEN + START
   ===================================================================== */
(function boot() {
  if (!window.gsap) { $(".load-text").textContent = "Please connect to the internet and refresh (GSAP failed to load)."; return; }
  const urls = [...new Set([...CONFIG.photos, ...CONFIG.timeline].map(x => x.src))];
  let done = 0, shown = { v: 0 }; const total = urls.length + 1;
  const bump = () => { done++; gsap.to(shown, { v: done / total * 100, duration: 0.6, onUpdate: () => $("#loadFill").style.width = shown.v + "%" }); };
  urls.forEach(u => { const im = new Image(); im.onload = im.onerror = bump; im.src = u; });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(bump);
  const minWait = new Promise(r => setTimeout(r, 2200)), maxWait = new Promise(r => setTimeout(r, 7000));
  const ready = new Promise(r => { const c = setInterval(() => { if (done >= total) { clearInterval(c); r(); } }, 100); });
  Promise.all([minWait, Promise.race([ready, maxWait])]).then(() => {
    $("#loadFill").style.width = "100%";
    gsap.to("#loader", { opacity: 0, duration: 0.9, onComplete: () => { $("#loader").style.display = "none"; } });
    show(1);
  });
})();
