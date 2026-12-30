import { icon } from "./icons.js?v=1.0.2";
import { Soundtrack } from "./soundtrack.js?v=1.0.2";
const $ = id => document.getElementById(id);
let timer;
export function notice(text) {
  $("notice").textContent = text;
  clearTimeout(timer);
  timer = setTimeout(() => $("notice").textContent = "", 3600);
}

let context, music, effects, loadingEffects, muted = false, lastCue = -1;
let scene = "title";
export function musicScene(next) {
  scene = next;
  if (music && !muted && !document.hidden) music.select(scene).catch(() => {});
}
try { muted = localStorage.getItem("loopshift-muted") === "1"; } catch {}
const cues = { edit:[0,.30], TAKE:[2,.38], SEND:[4,.45], win:[6,1.3] };
export function cue(key) {
  if (!effects || muted || document.hidden || !Object.hasOwn(cues, key)) return;
  if (key !== "win" && context.currentTime - lastCue < .115) return;
  lastCue = context.currentTime;
  const src = context.createBufferSource();
  src.buffer = effects;
  const gain = context.createGain();
  gain.gain.value = key === "edit" ? .27 : .45;
  src.connect(gain).connect(context.destination);
  src.start(0, ...cues[key]);
}
function wake() {
  if (muted || document.hidden) return;
  if (!context) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try { context = new Audio(); } catch { return; }
    music = new Soundtrack(context, decode);
    music.preload();
  }
  if (context.state !== "running") context.resume().catch(() => {});
  music.select(scene).catch(() => {});
  if (!effects && !loadingEffects) {
    loadingEffects = decode("actions.mp3")
      .then(buffer => { effects = buffer; })
      .catch(() => {})
      .finally(() => { loadingEffects = null; });
  }
}
async function decode(file) {
  const response = await fetch(file);
  if (!response.ok) throw Error("Audio unavailable");
  return context.decodeAudioData(await response.arrayBuffer());
}
export function soundButtons() {
  for (const b of document.querySelectorAll("[data-sound]")) {
    b.innerHTML = icon(muted ? "mute" : "volume");
    b.title = muted ? "Enable sound" : "Mute sound";
    b.setAttribute("aria-label", b.title);
    b.onclick = () => {
      muted = !muted;
      try { localStorage.setItem("loopshift-muted", muted ? "1" : "0"); } catch {}
      if (muted) context?.suspend().catch(() => {});
      else wake();
      soundButtons();
    };
  }
}
function gesture(e) { if (!e.target.closest?.("[data-sound]")) wake(); }
document.addEventListener("pointerdown", gesture);
document.addEventListener("click", gesture);
document.addEventListener("keydown", gesture);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) context?.suspend().catch(() => {});
  else if (context) wake();
});
soundButtons();
setInterval(() => {
  if (music && context?.state === "running" && !muted && !document.hidden)
    music.tick()?.catch(() => {});
}, 250);
if (!new URLSearchParams(location.search).has("preview")) wake();

let prompt;
const standalone = matchMedia("(display-mode: standalone)");
function installed() { $("install").hidden = standalone.matches || !!navigator.standalone; }
installed();
standalone.addEventListener?.("change", installed);
window.addEventListener("appinstalled", () => { $("install").hidden = true; });
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  prompt = event;
  installed();
});
$("install").innerHTML = icon("install") + "Install";
$("install").onclick = async () => {
  if (prompt) {
    const request = prompt;
    prompt = null;
    try {
      await request.prompt();
      if ((await request.userChoice).outcome === "accepted") $("install").hidden = true;
      return;
    } catch {}
  }
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  notice(apple ? "In Safari, tap Share → Add to Home Screen." :
    /Mac/.test(navigator.platform) && /Version.*Safari/.test(navigator.userAgent)
      ? "In Safari, choose File → Add to Dock."
      : "Open your browser menu → Install Loopshift or Add to Home screen.");
};

const button = $("update");
button.innerHTML = icon("update") + "Update";
let registration, applying = false;
function ready() {
  button.classList.add("ready");
  button.title = "Install update";
}
function watch(worker) {
  if (!worker) return;
  const sync = () => {
    if (worker.state === "installed" && registration.active) ready();
  };
  worker.addEventListener("statechange", sync);
  sync();
}
async function register() {
  if (!("serviceWorker" in navigator)) return;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (applying) location.reload();
  });
  registration = await navigator.serviceWorker.register("./sw.js", {updateViaCache:"none"});
  registration.addEventListener("updatefound", () => watch(registration.installing));
  watch(registration.installing);
  if (registration.waiting) ready();
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) registration.update().catch(() => {});
  });
}
const started = register().catch(() => {});
button.onclick = async () => {
  button.disabled = true;
  try {
    await started;
    if (!registration) return notice("Updates require a secure connection and service workers.");
    if (!registration.waiting) await registration.update();
    const worker = registration.installing;
    if (worker) {
      notice("Downloading…");
      await new Promise((resolve, reject) => {
        worker.addEventListener("statechange", () => {
          if (worker.state === "redundant") reject();
          if (["installed","activating","activated"].includes(worker.state)) resolve();
        });
      });
    }
    const waiting = registration.waiting;
    if (!waiting) return notice("Loopshift is up to date.");
    applying = true;
    notice("Updating…");
    waiting.postMessage("APPLY");
  } catch {
    notice("Couldn’t check for updates. Try again when online.");
  } finally { button.disabled = false; }
};
