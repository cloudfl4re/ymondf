const node = id => document.getElementById(id);
const role = node("role");
const record = node("record");
const preview = node("preview");
const takes = new Map();
const {tapes, briefs} = tapeCatalog;
const chinese = tapeCatalog.locales["zh-CN"];
const maxPeak = 10 ** (-3 / 20);
node("peak").high = maxPeak;
const cues = {
  laoyan: "数字、年份要清楚。最后一句像对听者的叮嘱，在“再开”前留一点时间。",
  archivist_young: "公文读得平。转到“私人的”时压低声音，像怕被旁人听见。",
  yan: "收尾要快。第 010 句是例行告知，声音不要扬起来。",
  villager_f: "在“回来的时候”后停顿，说到“他不记得”时放慢。",
  corridor: "把“下一份”说清楚，气声里仍要听得清字尾。",
  archivist_old: "句中自然换气，把“三份”和“三次”分开说清楚。"
};
let index = 0;
let session;

function fileName() {
  return tapes[index].id + ".wav";
}

function displayTime(seconds) {
  const two = n => String(Math.floor(n)).padStart(2, "0");
  node("time").textContent = two(seconds / 60) + ":" + two(seconds % 60);
}

function showLine(next) {
  index = next;
  const saved = takes.get(index);
  const speaker = role.value;
  node("brief").textContent = briefs[speaker];
  node("who").textContent = chinese.speakers[speaker];
  node("filename").textContent = fileName();
  node("script").textContent = chinese.lines[index];
  node("cue").textContent = cues[speaker];
  node("lines").replaceChildren();
  let total = 0;
  let done = 0;
  tapes.forEach((row, i) => {
    if (row.speaker !== speaker) return;
    total++;
    const btn = document.createElement("button");
    const number = document.createElement("b");
    const sample = document.createElement("span");
    number.textContent = row.code.slice(3);
    sample.textContent = chinese.lines[i];
    btn.append(number, sample, document.createElement("i"));
    btn.setAttribute("aria-current", String(i === index));
    if (takes.has(i)) {
      done++;
      btn.classList.add("ready");
      btn.setAttribute("aria-label", row.code + " 已录制");
    }
    btn.addEventListener("click", () => showLine(i));
    node("lines").append(btn);
  });
  node("summary").textContent = "已录 " + done + " / " + total;
  record.textContent = saved ? "重新录音" : "开始录音";
  preview.pause();
  preview.removeAttribute("src");
  preview.load();
  node("playback").hidden = !saved;
  displayTime(saved?.seconds || 0);
  if (saved) {
    preview.src = saved.url;
    node("download").href = saved.url;
    node("download").download = fileName();
    node("status").textContent = saved.overLimit
      ? "峰值超过 -3 dBFS，请调低麦克风音量后整句重录。"
      : "请回听，确认无误后下载。请保留文件名。";
  } else {
    node("status").textContent = "点击开始录音时才会请求麦克风权限。请只念台词正文。";
  }
}

function captureModule() {
  class MonoCapture extends AudioWorkletProcessor {
    constructor() {
      super();
      this.samples = new Int16Array(4096);
      this.length = 0;
      this.peak = 0;
      this.port.onmessage = () => {
        this.flush();
        this.port.postMessage(null);
      };
    }
    flush() {
      if (!this.length) return;
      const data = this.samples.slice(0, this.length);
      this.port.postMessage({data, peak: this.peak}, [data.buffer]);
      this.length = 0;
      this.peak = 0;
    }
    process(inputs) {
      const channel = inputs[0][0];
      if (channel) {
        for (let i = 0; i < channel.length; i++) {
          const value = Math.max(-1, Math.min(channel[i], 1));
          this.samples[this.length++] = Math.round(value * (value < 0 ? 32768 : 32767));
          this.peak = Math.max(this.peak, Math.abs(value));
          if (this.length === this.samples.length) this.flush();
        }
      }
      return true;
    }
  }
  registerProcessor("mono-capture", MonoCapture);
}

function makeWave(chunks, samples) {
  const header = new DataView(new ArrayBuffer(44));
  const text = (offset, value) => Array.from(value, (c, i) => header.setUint8(offset + i, c.charCodeAt(0)));
  text(0, "RIFF");
  header.setUint32(4, 36 + samples * 2, true);
  text(8, "WAVEfmt ");
  header.setUint32(16, 16, true);
  header.setUint16(20, 1, true);
  header.setUint16(22, 1, true);
  header.setUint32(24, 48000, true);
  header.setUint32(28, 96000, true);
  header.setUint16(32, 2, true);
  header.setUint16(34, 16, true);
  text(36, "data");
  header.setUint32(40, samples * 2, true);
  return new Blob([header, ...chunks], {type: "audio/wav"});
}

function lockLines(busy) {
  role.disabled = busy;
  node("lines").querySelectorAll("button").forEach(button => { button.disabled = busy; });
}

function release() {
  if (!session) return;
  session.stream?.getTracks().forEach(track => track.stop());
  session.processor?.disconnect();
  session.context?.close();
  session = undefined;
  node("peak").value = 0;
  lockLines(false);
  record.disabled = false;
  record.classList.remove("live");
}

function finish() {
  const {chunks, samples, overLimit} = session;
  release();
  if (samples) {
    if (takes.has(index)) URL.revokeObjectURL(takes.get(index).url);
    const url = URL.createObjectURL(makeWave(chunks, samples));
    takes.set(index, {url, seconds: samples / 48000, overLimit});
  }
  showLine(index);
  if (!samples) node("status").textContent = "没有收到音频，请检查输入设备。";
}

async function start() {
  preview.pause();
  node("playback").hidden = true;
  lockLines(true);
  record.disabled = true;
  node("status").textContent = "正在请求麦克风权限…";
  const active = session = {chunks: [], samples: 0, overLimit: false};
  try {
    const context = active.context = new AudioContext({sampleRate: 48000});
    await context.resume();
    const source = "(" + captureModule.toString() + ")()";
    await context.audioWorklet.addModule("data:text/javascript," + encodeURIComponent(source));
    if (session !== active) return;
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false}
    });
    if (session !== active) {
      stream.getTracks().forEach(track => track.stop());
      return;
    }
    active.stream = stream;
    const processor = active.processor = new AudioWorkletNode(context, "mono-capture", {
      numberOfOutputs: 0, channelCount: 1, channelCountMode: "explicit"
    });
    processor.port.onmessage = ({data}) => {
      if (session !== active) return;
      if (!data) return finish();
      active.chunks.push(data.data);
      active.samples += data.data.length;
      active.overLimit ||= data.peak > maxPeak;
      node("peak").value = data.peak;
      displayTime(active.samples / 48000);
    };
    stream.getAudioTracks()[0].addEventListener("ended", () => {
      if (session === active) stopRecording();
    });
    context.createMediaStreamSource(stream).connect(processor);
    displayTime(0);
    record.textContent = "停止录音";
    record.classList.add("live");
    record.disabled = false;
    node("status").textContent = "正在录制 " + fileName() + "，读完后留 0.3 秒再停止。";
  } catch (error) {
    if (session !== active) return;
    console.error("录音启动失败", error.name, error.message);
    release();
    showLine(index);
    node("status").textContent = error.name === "NotAllowedError"
      ? "麦克风权限未获准。请在浏览器中允许此页面使用麦克风。"
      : "无法启动录音。请检查麦克风，并使用桌面版 Chrome 或 Edge 打开本地页面。";
  }
}

function stopRecording() {
  record.disabled = true;
  session.processor.port.postMessage("finish");
}

Object.keys(briefs).forEach(id => role.add(new Option(chinese.speakers[id], id)));
role.addEventListener("change", () => showLine(tapes.findIndex(row => row.speaker === role.value)));
record.addEventListener("click", () => session ? stopRecording() : start());
window.addEventListener("pagehide", () => {
  release();
  takes.forEach(take => URL.revokeObjectURL(take.url));
  takes.clear();
});
window.addEventListener("pageshow", event => {
  if (event.persisted) showLine(index);
});
showLine(0);
