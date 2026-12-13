const element = id => document.getElementById(id);
const player = element("music");
const seek = element("position");
const track = element("track");
const language = element("language");
const code = element("code");
const {tapes, music, locales} = tapeCatalog;
let current = 0;
let error = "";

const browserLanguage = navigator.language.replace(/^zh-Hant-(HK|MO)$/i, "zh-HK").replace(/^zh-Hant$/i, "zh-TW");
language.value = [location.hash.slice(1), browserLanguage, browserLanguage.split("-")[0]]
  .find(tag => Object.hasOwn(locales, tag)) || "zh-CN";

function showLine() {
  const data = locales[language.value];
  const row = tapes[current];
  element("identifier").textContent = row.code;
  element("reference").textContent = row.code;
  element("speaker").textContent = data.speakers[row.speaker];
  element("volume").textContent = data.volumes[Number(row.code.slice(0, 2)) - 1];
  element("line").textContent = data.lines[current];
  element("prev").disabled = !current;
  element("next").disabled = current === tapes.length - 1;
  element("count").textContent = (current + 1) + " / " + tapes.length;
}

function setProblem(reason) {
  error = reason;
  code.setAttribute("aria-invalid", String(Boolean(reason)));
  element("problem").textContent = tapeText[language.value][reason] || "";
}

function go(index) {
  current = index;
  code.value = tapes[current].code;
  setProblem("");
  showLine();
}

function syncPlayback() {
  const playing = !player.paused && !player.error;
  const copy = tapeText[language.value];
  document.querySelector(".cassette").classList.toggle("playing", playing);
  element("play").setAttribute("aria-label", playing ? copy.pause : copy.play);
  element("play-icon").setAttribute("d", playing ? "M6 4h4v16H6zM14 4h4v16h-4z" : "M7 4v16l13-8z");
  element("audio-notice").textContent = player.error ? copy.unavailable : copy.musicOnly;
}

function displayTime(value) {
  const seconds = Math.floor(value);
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}

function syncTime() {
  const length = music[track.selectedIndex].seconds;
  seek.max = length;
  seek.value = player.currentTime;
  const time = displayTime(player.currentTime) + " / " + displayTime(length);
  seek.setAttribute("aria-valuetext", time);
  element("counter").textContent = time;
}

function translate() {
  const tag = language.value;
  const copy = tapeText[tag];
  document.documentElement.lang = tag;
  document.title = "YMONDF-01 · " + copy.title;
  element("home").href = "index.html#" + tag;
  language.setAttribute("aria-label", copy.language);
  seek.setAttribute("aria-label", copy.seek);
  document.querySelectorAll("[data-copy]").forEach(node => {
    node.textContent = copy[node.dataset.copy];
  });
  const selected = Math.max(track.selectedIndex, 0);
  track.replaceChildren(...locales[tag].volumes.map((title, index) =>
    new Option(String(index + 1).padStart(2, "0") + "   " + title, String(index))));
  track.selectedIndex = selected;
  setProblem(error);
  showLine();
  syncPlayback();
}

async function playMusic() {
  try {
    await player.play();
  } catch (failure) {
    if (failure.name !== "AbortError") element("audio-notice").textContent = tapeText[language.value].unavailable;
  }
}

function loadTrack() {
  const resume = !player.paused;
  player.src = "../../docs/tape_source/music/" + music[track.selectedIndex].file;
  player.load();
  syncTime();
  syncPlayback();
  if (resume) playMusic();
}

element("search").addEventListener("submit", event => {
  event.preventDefault();
  const input = code.value.normalize("NFKC").trim().replace(/^tape_/i, "").replace(/[_‐‑–—−]/g, "-");
  const index = tapes.findIndex(item => item.code === input);
  if (index >= 0) return go(index);
  setProblem(/^\d{2}-\d{3}$/.test(input) ? "absent" : "invalid");
  code.focus();
  code.select();
});

code.addEventListener("input", () => setProblem(""));
language.addEventListener("change", translate);
element("prev").addEventListener("click", () => go(current - 1));
element("next").addEventListener("click", () => go(current + 1));
track.addEventListener("change", loadTrack);
element("play").addEventListener("click", () => player.paused ? playMusic() : player.pause());
seek.addEventListener("input", () => {
  player.currentTime = Number(seek.value);
  syncTime();
});
player.addEventListener("timeupdate", syncTime);
for (const event of ["playing", "pause", "error"]) player.addEventListener(event, syncPlayback);
window.addEventListener("pagehide", () => player.pause());
translate();
loadTrack();
