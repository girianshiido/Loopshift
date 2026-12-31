import { icon } from "./icons.js?v=1.11.0";
import { Soundtrack } from "./soundtrack.js?v=1.11.0";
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
    // Mobile/low-memory devices decode stereo PCM at 32 kHz rather than
    // retaining ~48 kHz buffers. Unsupported rates fall back to native.
    const compactAudio = matchMedia("(pointer:coarse)").matches ||
      (navigator.deviceMemory != null && navigator.deviceMemory <= 4);
    try { context = compactAudio ? new Audio({sampleRate:32000}) : new Audio(); }
    catch { try { context = new Audio(); } catch { return; } }
    music = new Soundtrack(context, decode);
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
async function decode(file, signal) {
  const response = await fetch(file,{signal});
  if (!response.ok) throw Error("Audio unavailable");
  const bytes = await response.arrayBuffer();
  if (signal?.aborted) throw new DOMException("Aborted","AbortError");
  return context.decodeAudioData(bytes);
}
export function soundButtons() {
  for (const b of document.querySelectorAll("[data-sound]")) {
    b.innerHTML = icon(muted ? "mute" : "volume");
    b.title = muted ? "Enable sound" : "Mute sound";
    b.setAttribute("aria-label", b.title);
    b.onclick = () => {
      muted = !muted;
      try { localStorage.setItem("loopshift-muted", muted ? "1" : "0"); } catch {}
      if (muted) { music?.discardPreparation(); context?.suspend().catch(() => {}); }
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
  if (document.hidden) { music?.discardPreparation(); context?.suspend().catch(() => {}); }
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

const button = $("update"), reload = $("reloadUpdate");
button.innerHTML = icon("update") + "Update";
let registration, applying = false, reloadRequired = false, activationTimer;
let guard = () => true;
export function updateGuard(fn) { guard = fn; }
function syncUpdate() {
  const waiting = !!registration?.waiting;
  button.classList.toggle("ready", reloadRequired || waiting);
  button.title = reloadRequired ? "Reload to finish updating" : waiting ? "Install update" : "Check for updates";
  button.innerHTML = icon("update") + (reloadRequired ? "Reload" : "Update");
  reload.hidden = !reloadRequired;
}
function requestReload() {
  applying = false;
  clearTimeout(activationTimer);
  if (!guard()) {
    notice("Game not saved. Export it before reloading.");
    syncUpdate();
    return;
  }
  location.reload();
}
reload.onclick = requestReload;
function watch(worker) {
  if (!worker) return;
  worker.addEventListener("statechange", syncUpdate);
  syncUpdate();
}
async function register() {
  if (!("serviceWorker" in navigator)) return;
  let controller = navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    const next = navigator.serviceWorker.controller;
    if (next && (applying || (controller && controller !== next))) {
      reloadRequired = true;
      syncUpdate();
      if (applying) requestReload();
    }
    controller = next;
  });
  registration = await navigator.serviceWorker.register("./sw.js", {updateViaCache:"none"});
  registration.addEventListener("updatefound", () => watch(registration.installing));
  watch(registration.installing);
  syncUpdate();
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      syncUpdate();
      registration.update().catch(() => {});
    }
  });
}
function waitForInstall(worker) {
  return new Promise((resolve,reject) => {
    const timeout = setTimeout(() => finish(false),45000);
    function finish(ok) {
      clearTimeout(timeout);
      worker.removeEventListener("statechange",check);
      ok ? resolve() : reject(new Error("Update unavailable"));
    }
    function check() {
      if (worker.state === "redundant") finish(false);
      else if (["installed","activating","activated"].includes(worker.state)) finish(true);
    }
    worker.addEventListener("statechange",check);
    check(); // The worker may already have finished installing.
  });
}
const started = register().catch(() => {});
button.onclick = async () => {
  if (reloadRequired) { requestReload(); return; }
  if (applying) return;
  button.disabled = true;
  try {
    await started;
    if (!registration) return notice("Updates require a secure connection and service workers.");
    if (!registration.waiting) await registration.update();
    if (registration.installing) {
      notice("Downloading…");
      await waitForInstall(registration.installing);
    }
    if (reloadRequired) { requestReload(); return; }
    const waiting = registration.waiting;
    if (!waiting) {
      syncUpdate();
      return notice("Loopshift is up to date.");
    }
    applying = true;
    notice("Updating…");
    activationTimer = setTimeout(() => {
      applying = false;
      syncUpdate();
      notice(reloadRequired ? "Reload to finish updating." : "Update pending. Try again.");
    },45000);
    waiting.postMessage("APPLY");
  } catch {
    applying = false;
    clearTimeout(activationTimer);
    syncUpdate();
    notice("Couldn’t check for updates. Try again when online.");
  } finally { button.disabled = false; }
};
