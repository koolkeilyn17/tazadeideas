const $ = id => document.getElementById(id);
const KEY = "taza-de-ideas";
let S = { i: 0, timers: {}, music: true };
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && SCREENS[o.i]) S = Object.assign(S, o); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

let live = false;      // true after the first tap, once sound is allowed
let phaseTimer = null; // the 2 seconds of "Fase completa"
let waiting = false;   // a step whose timer starts when its recording ends
const cur = () => SCREENS[S.i];

/* ---------- drawing ---------- */
function crop(img, [cx, cy, cw, ch, r = 0], x, y, w, extra = "") {
  const k = w / cw, el = document.createElement("div");
  el.className = "crop";
  el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${ch * k}px;border-radius:${r * k}px;${extra}`;
  const im = new Image(); im.src = `img/${img}.png`; im.alt = "";
  im.style.cssText = `width:${2360 * k}px;height:${1640 * k}px;left:${-cx * k}px;top:${-cy * k}px`;
  el.append(im); $("view").append(el);
  return { x, y, k, cx, cy };
}
const TOP = 10, H = 732; // image area; the button bar is below it
function card(img, maxW = 1050, maxH = H) {
  const c = CROPS[img] || FULL, w = Math.min(maxW, maxH * c[2] / c[3]);
  return crop(img, c, (1180 - w) / 2, TOP + (H - w * c[3] / c[2]) / 2, w);
}
// The circle from timer.png, enlarged so the numbers can be read across the table.
function circle(cx, cy, d) {
  crop("timer", CIRCLE, cx - d / 2, cy - d / 2, d, "border-radius:50%;background:none");
  const t = document.createElement("div");
  t.className = "time"; t.style.cssText = `left:${cx - d / 2}px;top:${cy - d / 2}px;width:${d}px;height:${d}px`;
  t.innerHTML = '<span id="clock"></span>'; $("view").append(t);
}
function button(label, fn, cls = "main") {
  const b = document.createElement("button"); b.className = "btn " + cls; b.textContent = label; b.onclick = fn; return b;
}

function draw() {
  const s = cur(), home = s.type === "home";
  $("view").replaceChildren();
  $("stage").style.setProperty("--c", s.color || "#572e0f");
  $("stage").style.setProperty("--t", s.color === C.tost ? "#2b1605" : "#fff");
  $("stage").classList.toggle("home", home);
  $("cancel").hidden = home; $("repeat").hidden = home; $("repeat").disabled = !s.audio;
  $("back").hidden = home; $("fwd").hidden = home || s.type === "H";
  if (home) {
    crop("logo", [0, 0, 2360, 1640, 60], 160, 40, 860);
    const p = document.createElement("div"); p.id = "offline"; $("view").append(p); offlineText();
  } else if (s.type === "C") card("fase_completa", 900);
  else if (s.type === "H") card(s.img, 900);
  else if (s.type === "B") {
    if (s.img) crop(s.img, FULL, 62, 246, 374);
    const b = crop("timer", CROPS.timer, s.img ? 452 : 257, 46, 666);
    circle(b.x + (1170.5 - b.cx) * b.k, b.y + (962 - b.cy) * b.k, 392);
  } else {
    const b = card(s.img);
    if (s.circle) circle(b.x + s.circle[0] * b.k, b.y + s.circle[1] * b.k, s.circle[2] * b.k);
  }
  drawActions(); tick();
}
function drawActions() {
  const s = cur(), t = S.timers[s.n], next = SCREENS[S.i + 1], a = [];
  if (s.type === "home") a.push(button("Empezar", start));
  else if (s.type === "H") a.push(button("Terminar", askHome));
  else if (s.min) {
    if (t && t.end) a.push(button("Pausar", pause, "plain"));
    else if (!t || t.left > 0) a.push(button(t ? "Seguir" : "Iniciar tiempo", () => run(), t || s.auto ? "plain" : "main"));
    if (t || s.auto) a.push(button("Continuar", go));
  } else if (s.type === "A" && next.min && !next.auto) a.push(button("Iniciar tiempo", () => { go(); startAsked(); }));
  else if (s.type !== "C") a.push(button("Continuar", go));
  $("actions").replaceChildren(...a);
  $("stage").classList.toggle("paused", !!(t && !t.end && t.left > 0));
}

/* ---------- navigation ---------- */
function show(i, dir = 1) {
  clearTimeout(phaseTimer); waiting = false; Sound.stop(); closeDialog();
  const old = S.timers[cur().n];
  if (old && old.end) { old.left = Math.max(0, old.end - Date.now()); old.end = 0; } // leaving a screen pauses its timer
  if (old && !old.left) delete S.timers[cur().n];
  S.i = i; save(); draw(); enter(dir);
}
function enter(dir) {
  if (!live) return;
  const s = cur(), used = S.timers[s.n];
  if (s.type === "C") phaseTimer = setTimeout(go, 2000);
  if (s.auto && dir > 0) { if (used) startAsked(); else waiting = true; }
  if (s.audio && !(used && s.auto)) Sound.say(s.audio, voiceEnded);
  const n = SCREENS[S.i + 1]; if (n) { Sound.preload(n.audio); if (n.img) new Image().src = `img/${n.img}.png`; }
}
const voiceEnded = () => { if (waiting) run(); };
const go = () => { if (S.i < SCREENS.length - 1) show(S.i + 1); };
function back() {
  let i = S.i - 1;
  while (i > 0 && SCREENS[i].type === "C") i--;
  show(Math.max(0, i), -1);
}
function start() { live = true; Sound.unlock(); wake(); show(1); }
function toHome() { S.timers = {}; show(0); S.timers = {}; save(); }
const askHome = () => ask("¿Seguro que quieren volver al inicio?", [["No", null, "plain"], ["Sí, volver", toHome]]);

/* ---------- timer ---------- */
const fmt = ms => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const total = () => cur().min * 60000;
function run() {
  waiting = false;
  const t = S.timers[cur().n] || { left: total() };
  S.timers[cur().n] = { left: t.left, end: Date.now() + t.left };
  save(); drawActions(); tick();
}
function pause() {
  const t = S.timers[cur().n]; t.left = Math.max(0, t.end - Date.now()); t.end = 0;
  save(); drawActions(); tick();
}
// A timer that was already used is never restarted without asking.
function startAsked() {
  const t = S.timers[cur().n];
  if (!t) return run();
  ask(`Quedaban ${fmt(t.left)} en el temporizador.`, [
    ["Empezar de nuevo", () => { delete S.timers[cur().n]; run(); }, "plain"], ["Seguir", run]]);
}
function tick() {
  const el = $("clock"); if (!el) return;
  const s = cur(), t = S.timers[s.n], left = !t ? total() : t.end ? Math.max(0, t.end - Date.now()) : t.left;
  const txt = fmt(left);
  if (el.textContent !== txt) {
    el.innerHTML = txt.replace(":", "<i>:</i>");
    el.classList.toggle("tight", !!s.circle && txt.length > 4); // "10:00" is on screen for one second
  }
  if (t && t.end && left <= 0 && live) {
    t.left = t.end = 0; save(); Sound.bell();
    if (s.type === "B2") { go(); return; }
    drawActions(); ask("Se acabó el tiempo", [["Continuar", go]]);
  }
}
setInterval(tick, 200);

/* ---------- dialog ---------- */
function ask(text, btns) {
  $("dialogText").textContent = text;
  $("dialogBtns").replaceChildren(...btns.map(([l, f, c]) => button(l, () => { closeDialog(); if (f) f(); }, c)));
  $("dialog").hidden = false;
}
const closeDialog = () => { $("dialog").hidden = true; };

/* ---------- keep the screen awake ---------- */
let lock = null;
async function wake() {
  if (!live || lock || document.visibilityState !== "visible" || !navigator.wakeLock) return;
  try { lock = await navigator.wakeLock.request("screen"); lock.addEventListener("release", () => { lock = null; }); } catch (e) { lock = null; }
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { if (live) Sound.unlock(); wake(); tick(); } });
document.addEventListener("pointerup", () => { if (live) { Sound.unlock(); wake(); } });

/* ---------- controls ---------- */
$("cancel").onclick = askHome;
$("back").onclick = back;
$("fwd").onclick = go;
$("repeat").onclick = () => { if (cur().audio) Sound.say(cur().audio, voiceEnded); };
const drawMusic = () => { $("music").classList.toggle("off", !S.music); $("music").setAttribute("aria-pressed", S.music); Sound.setMusic(S.music); };
$("music").onclick = () => { S.music = !S.music; save(); drawMusic(); };
$("music").hidden = true;
Sound.music.then(ok => { $("music").hidden = !ok; });
drawMusic();

const fit = () => { const k = Math.min(innerWidth / 1180, innerHeight / 820); $("stage").style.transform = `scale(${k}) translate(-50%,-50%)`; };
addEventListener("resize", fit); fit();

/* ---------- offline ---------- */
let offline = "";
function offlineText() { const e = $("offline"); if (e) e.textContent = offline; }
if ("serviceWorker" in navigator) {
  // When a new version has been downloaded, show it, but never in the middle of a game.
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener("controllerchange", () => { if (!live && S.i === 0) location.reload(); });
  offline = "Preparando la app para usarla sin internet…";
  navigator.serviceWorker.register("sw.js").catch(() => { offline = "No se pudo guardar la app para usarla sin internet."; offlineText(); });
  navigator.serviceWorker.ready.then(() => { offline = "Lista para usar sin internet"; offlineText(); });
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}

/* ---------- open, or reopen where the team was ---------- */
draw();
if (S.i > 0) ask("¿Listos para seguir donde quedaron?", [["Seguir", () => {
  live = true; Sound.unlock(); wake();
  const t = S.timers[cur().n]; if (t) tick(); else enter(1);
}]]);
