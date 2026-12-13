const part = id => document.getElementById(id);
const copy = tapeCatalog.locales["zh-CN"];
const audio = part("preview");
const files = part("files");
const buttons = [];
let selected = 0;
let tracks = [];
let extra = [];
let playbackUrl;

function inspectHeader(buffer) {
  const data = new DataView(buffer);
  const ascii = (offset, size) => String.fromCharCode(...new Uint8Array(buffer, offset, size));
  if (data.byteLength >= 12 && ascii(0, 4) === "RIFF" && ascii(8, 4) === "WAVE") {
    for (let offset = 12; offset + 8 <= data.byteLength;) {
      const size = data.getUint32(offset + 4, true);
      if (ascii(offset, 4) === "fmt " && size >= 16 && offset + 24 <= data.byteLength) {
        return {
          encoding: data.getUint16(offset + 8, true),
          channels: data.getUint16(offset + 10, true),
          hz: data.getUint32(offset + 12, true),
          bits: data.getUint16(offset + 22, true)
        };
      }
      offset += 8 + size + (size % 2);
    }
  }
}

async function describe(item) {
  if (!item.files.length) return "缺行";
  if (item.files.length > 1) return "重复交件";
  const file = item.files[0];
  const header = inspectHeader(await file.slice(0, 65536).arrayBuffer());
  if (!header) return "需确认格式";
  item.hz = header.hz;
  if (header.encoding !== 1) return "需 PCM 编码";
  if (header.channels !== 1) return "需单声道";
  if (header.hz !== 48000) return "采样率不符";
  if (![16, 24].includes(header.bits)) return "位深不符";
  return "待审听";
}

function reset() {
  tracks = tapeCatalog.tapes.map(tape => ({
    name: tape.id,
    speaker: copy.speakers[tape.speaker],
    files: [], result: "缺行", note: "", heard: false
  }));
  extra = [];
}

function count() {
  let passed = 0;
  let missing = 0;
  tracks.forEach((entry, i) => {
    if (entry.result === "通过") passed++;
    if (entry.result === "缺行") missing++;
    buttons[i].lastChild.textContent = entry.result;
    buttons[i].setAttribute("aria-current", String(i === selected));
  });
  part("summary").textContent = "通过 " + passed + " / " + tracks.length;
  part("issues").textContent = "缺行 " + missing + "，未匹配 " + extra.length + "。";
}

function clearSource() {
  audio.pause();
  audio.removeAttribute("src");
  audio.load();
  if (playbackUrl) URL.revokeObjectURL(playbackUrl);
  playbackUrl = undefined;
}

function show(i) {
  clearSource();
  selected = i;
  const entry = tracks[i];
  part("script").textContent = copy.lines[i];
  part("who").textContent = entry.speaker;
  part("filename").textContent = entry.name;
  part("note").value = entry.note;
  const ready = ["待审听", "复录", "通过"].includes(entry.result);
  part("decision").disabled = !ready;
  part("accept").disabled = !entry.heard;
  document.querySelectorAll('[name="result"]').forEach(radio => {
    radio.checked = radio.value === entry.result;
  });
  const rate = entry.hz === undefined ? "" : entry.hz + " Hz";
  const names = entry.files.map(f => f.name).join(" / ");
  part("status").textContent = [ready ? "" : entry.result, names, rate].filter(Boolean).join(" · ");
  audio.hidden = !ready;
  if (ready) {
    playbackUrl = URL.createObjectURL(entry.files[0]);
    audio.src = playbackUrl;
  }
  count();
}

files.addEventListener("change", async () => {
  files.disabled = true;
  part("save").disabled = true;
  buttons.forEach(button => { button.disabled = true; });
  part("decision").disabled = true;
  clearSource();
  reset();
  for (const file of files.files) {
    const entry = tracks.find(t => file.name === t.name + ".wav");
    if (entry) entry.files.push(file);
    else extra.push(file.name);
  }
  for (const entry of tracks) {
    try {
      entry.result = await describe(entry);
    } catch {
      entry.result = "无法读取";
    }
  }
  buttons.forEach(button => { button.disabled = false; });
  files.disabled = false;
  part("save").disabled = false;
  show(Math.max(0, tracks.findIndex(t => t.files.length)));
});

audio.addEventListener("ended", () => {
  tracks[selected].heard = true;
  part("accept").disabled = false;
});
audio.addEventListener("error", () => {
  if (!playbackUrl || !audio.error) return;
  tracks[selected].result = "无法解码";
  show(selected);
});
part("decision").addEventListener("change", event => {
  if (event.target.name !== "result") return;
  tracks[selected].result = event.target.value;
  count();
});
part("note").addEventListener("input", event => { tracks[selected].note = event.target.value; });
part("save").addEventListener("click", () => {
  const lines = tracks.map(entry => [
    entry.name, entry.speaker, entry.result, entry.hz ? entry.hz + " Hz" : "",
    entry.files.map(file => file.name).join(" / "), entry.note.trim()
  ].filter(Boolean).join("    "));
  const text = ["YMONDF 卷一录音审听单", part("summary").textContent, "", ...lines, "", "未匹配文件", ...extra].join("\r\n");
  const link = document.createElement("a");
  link.download = "vol_01_review.txt";
  link.href = URL.createObjectURL(new Blob([text], {type: "text/plain;charset=utf-8"}));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});

reset();
tapeCatalog.tapes.forEach((row, i) => {
  const button = document.createElement("button");
  const name = document.createElement("b");
  name.textContent = row.code;
  button.append(name, document.createElement("span"));
  button.addEventListener("click", () => show(i));
  buttons.push(button);
  part("lines").append(button);
});
window.addEventListener("pagehide", clearSource);
window.addEventListener("pageshow", event => { if (event.persisted) show(selected); });
show(0);
