const items = [
  ["key_part_moon", "M7K"],
  ["key_part_gatekeeper", "G4T"],
  ["key_part_herald", "H9D"],
  ["key_part_namer", "N3R"],
  ["key_part_windless", "W5S"]
];
const alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const groups = items.map(([, code]) => code);
const language = document.querySelector("#language");
const form = document.querySelector("#check");
const parts = document.querySelector("#parts");
const receipt = document.querySelector("#receipt");
const alertLine = document.querySelector("#message");
const serial = document.querySelector("#serial");
const folio = document.querySelector("#folio");
const inputs = [];
let error;

function locale(tag) {
  if (translations[tag]) return tag;
  if (/^zh-(?:hant-)?(hk|mo)/i.test(tag)) return "zh-HK";
  if (/^zh-(hant|tw)/i.test(tag)) return "zh-TW";
  if (/^zh/i.test(tag)) return "zh-CN";
  return tag.split("-")[0];
}

function translate() {
  const copy = translations[language.value];
  document.querySelector("#tape-link").href = "tapes.html#" + language.value;
  document.documentElement.lang = language.value;
  document.title = "YMONDF-01 · " + copy.title;
  language.setAttribute("aria-label", copy.language);
  document.querySelector(".redaction").setAttribute("aria-label", copy.redacted);
  document.querySelectorAll("[data-key]").forEach(node => {
    node.textContent = copy[node.dataset.key];
  });
  parts.querySelectorAll(".part-name").forEach((node, index) => {
    node.textContent = copy.parts[index];
    inputs[index].setAttribute("aria-label", (index + 1) + ". " + copy.parts[index]);
  });
  if (error) alertLine.textContent = copy[error.type].replace("{n}", error.index + 1);
}

function clearError() {
  if (error) inputs[error.index].removeAttribute("aria-invalid");
  error = undefined;
  alertLine.textContent = "";
}

function report(type, index, selectText = true) {
  clearError();
  error = {type, index};
  alertLine.textContent = translations[language.value][type].replace("{n}", index + 1);
  inputs[index].setAttribute("aria-invalid", "true");
  inputs[index].focus();
  if (selectText) inputs[index].select();
}

function normalize(text) {
  return text.normalize("NFKC").replace(/[a-z]/g, char => char.toUpperCase());
}

function paste(event, index) {
  const text = normalize(event.clipboardData.getData("text")).trim();
  event.preventDefault();
  if (!text) return;
  const split = /[-‐‑–—−]/u.test(text)
    ? text.replace(/\s+/gu, "").split(/[-‐‑–—−]/u)
    : text.split(/\s+/u);
  if (split.length === 1 && text.length <= 3) {
    inputs[index].value = text;
    edit(index);
    return;
  }
  const pasted = split.length === 1 && text.length === 15 ? text.match(/.{3}/gu) : split;
  if (pasted.length !== groups.length) return report("format", index);
  const bad = pasted.findIndex(part => part.length !== 3);
  if (bad !== -1) return report("length", bad);
  clearError();
  inputs.forEach((input, i) => { input.value = pasted[i]; });
  inputs.at(-1).focus();
}

function edit(index) {
  const input = inputs[index];
  const value = normalize(input.value);
  if (value !== input.value) input.value = value;
  clearError();
  if ([...value].some(char => !alphabet.includes(char))) return report("invalid", index, false);
  if (value.length === 3 && inputs[index + 1]) {
    inputs[index + 1].focus();
    inputs[index + 1].select();
  }
}

items.forEach(([id], index) => {
  const label = document.createElement("label");
  const icon = document.createElement("img");
  const name = document.createElement("span");
  const input = document.createElement("input");
  icon.src = "assets/ymondf/" + id + ".png";
  icon.alt = "";
  icon.width = icon.height = 40;
  name.className = "part-name";
  input.type = "text";
  input.maxLength = 3;
  input.spellcheck = false;
  input.autocapitalize = "characters";
  input.autocomplete = "off";
  input.enterKeyHint = index === items.length - 1 ? "done" : "next";
  input.setAttribute("aria-describedby", "help message");
  input.placeholder = "___";
  input.addEventListener("paste", event => paste(event, index));
  input.addEventListener("input", event => {
    if (!event.isComposing) edit(index);
  });
  input.addEventListener("compositionend", () => edit(index));
  input.addEventListener("keydown", event => {
    if (event.isComposing) return;
    if (event.key === "-" && !input.value && inputs[index - 1]?.value.length === 3) {
      event.preventDefault();
      return;
    }
    if (event.key === "Backspace" && !input.value && index > 0) {
      event.preventDefault();
      const previous = inputs[index - 1];
      previous.focus();
      previous.setSelectionRange(previous.value.length, previous.value.length);
    }
    if ((event.key === "-" || event.key === "Enter") && input.value.length === 3 && inputs[index + 1]) {
      event.preventDefault();
      inputs[index + 1].focus();
    }
  });
  inputs.push(input);
  label.append(icon, name, input);
  parts.append(label);
});

form.addEventListener("submit", event => {
  event.preventDefault();
  clearError();
  for (const [index, input] of inputs.entries()) {
    if (input.value.length !== 3) return report("length", index);
    if ([...input.value].some(char => !alphabet.includes(char))) return report("invalid", index);
    if (input.value !== groups[index]) return report("wrong", index);
  }
  serial.textContent = inputs.map(input => input.value).join("-");
  folio.textContent = "10 / 10";
  form.hidden = true;
  receipt.hidden = false;
  document.querySelector("#accepted").focus();
});

form.addEventListener("reset", () => {
  clearError();
  inputs[0].focus();
});
document.querySelector("#back").addEventListener("click", () => {
  receipt.hidden = true;
  form.hidden = false;
  serial.textContent = "";
  folio.textContent = "09 / 10";
  form.reset();
});
document.querySelector("#print").addEventListener("click", () => window.print());
language.addEventListener("change", translate);
language.value = Object.hasOwn(translations, location.hash.slice(1))
  ? location.hash.slice(1)
  : navigator.languages.map(locale).find(tag => translations[tag]) || "zh-CN";
translate();
form.hidden = false;
