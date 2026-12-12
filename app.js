"use strict";

const storageKey = "ubuntu-terminal-address-v1";
const settings = document.querySelector("#settings");
const saved = document.querySelector("#saved");
const form = document.querySelector("#address-form");
const addressInput = document.querySelector("#address");
const addressError = document.querySelector("#address-error");
const target = document.querySelector("#saved-address");
const openTerminal = document.querySelector("#open-terminal");
const editButton = document.querySelector("#change");
const cancelButton = document.querySelector("#cancel");
const storageNote = document.querySelector("#storage-note");

function parseAddress(input) {
  const value = input.trim();
  const authority = /^https:\/\/([^/?#]+)/i.exec(value)?.[1];
  if (!authority || authority.includes("@") || /[\u0000-\u0020\u007f\\?#]/.test(value)) {
    return null;
  }
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && url.hostname && !url.username && !url.password) {
      return url.href;
    }
  } catch {
    return null;
  }
  return null;
}

function readAddress() {
  try {
    return parseAddress(localStorage.getItem(storageKey) ?? "");
  } catch {
    return null;
  }
}

let address = readAddress();
let storedInBrowser = Boolean(address);

function showError(message) {
  addressError.textContent = message;
  addressError.hidden = !message;
  if (message) addressInput.setAttribute("aria-invalid", "true");
  else addressInput.removeAttribute("aria-invalid");
}

function showSettings(focus = false) {
  saved.hidden = true;
  settings.hidden = false;
  addressInput.value = address ?? "";
  cancelButton.hidden = !address;
  showError("");
  if (focus) addressInput.focus();
}

function showLauncher(focus = false) {
  settings.hidden = true;
  saved.hidden = false;
  target.textContent = address;
  openTerminal.href = address;
  storageNote.hidden = storedInBrowser;
  storageNote.textContent = storedInBrowser ? "" : "Настройки браузера позволяют сохранить этот адрес только на время открытой вкладки.";
  if (focus) openTerminal.focus();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const updated = parseAddress(addressInput.value);
  if (!updated) {
    showError("Введите HTTPS-ссылку на терминал без параметров и данных для входа.");
    addressInput.focus();
    return;
  }
  address = updated;
  try {
    localStorage.setItem(storageKey, address);
    storedInBrowser = true;
  } catch {
    storedInBrowser = false;
  }
  showLauncher(true);
});

addressInput.addEventListener("input", () => showError(""));
editButton.addEventListener("click", () => showSettings(true));
cancelButton.addEventListener("click", () => showLauncher(true));

if (address) showLauncher();
else showSettings();
