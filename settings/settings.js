/*
 * Settings popup. It only reads and writes two saved settings; the
 * background worker notices the change and switches privacy mode.
 */

const DEFAULTS = { privacy: false, peek: false };

// Outside Chrome (when this page is opened as a plain file for a look) there
// is no extension storage; keep the values in memory so the page still works.
const extension = globalThis.chrome?.storage ? globalThis.chrome : null;
let memory = { ...DEFAULTS };

async function load() {
  return extension ? extension.storage.local.get(DEFAULTS) : { ...memory };
}

async function save(patch) {
  if (extension) {
    await extension.storage.local.set(patch);
  } else {
    memory = { ...memory, ...patch };
  }
}

const privacy = document.getElementById("privacy");
const peek = document.getElementById("peek");
const peekRow = document.getElementById("peek-row");

function render(settings) {
  privacy.checked = settings.privacy;
  peek.checked = settings.peek;
  peek.disabled = !settings.privacy;
  peekRow.classList.toggle("disabled", !settings.privacy);
}

privacy.addEventListener("change", async () => {
  await save({ privacy: privacy.checked });
  render(await load());
});

peek.addEventListener("change", async () => {
  await save({ peek: peek.checked });
  render(await load());
});

// What the background worker last did to the open Moneyline tabs.
function renderStatus(status) {
  const note = document.getElementById("status-note");
  note.classList.remove("problem");
  if (!status) {
    note.textContent = "";
  } else if (status.tabs === 0) {
    note.textContent = "No Moneyline tab is open. It will apply when you open one.";
  } else if (status.failed === 0) {
    note.textContent = `Applied to ${status.tabs} open Moneyline ${status.tabs === 1 ? "tab" : "tabs"}.`;
  } else {
    note.classList.add("problem");
    note.textContent = `Could not update ${status.failed} of ${status.tabs} open Moneyline ${status.tabs === 1 ? "tab" : "tabs"}. Refresh the page to apply it. (${status.error})`;
  }
}

async function loadStatus() {
  return extension ? (await extension.storage.local.get({ status: null })).status : null;
}

// Keep the switches and the status right when anything changes, including the shortcut.
extension?.storage.onChanged.addListener(async (changes, area) => {
  if (area !== "local") return;
  render(await load());
  renderStatus(await loadStatus());
});

async function showShortcut() {
  const note = document.getElementById("shortcut-note");
  const commands = (await extension?.commands?.getAll()) ?? [];
  const shortcut = commands.find((command) => command.name === "toggle-privacy")?.shortcut;
  note.textContent = "";
  if (shortcut) {
    const key = document.createElement("kbd");
    key.textContent = shortcut;
    note.append("Press ", key, " on any page to switch privacy mode.");
  } else {
    note.append("No keyboard shortcut is set. You can add one at chrome://extensions/shortcuts.");
  }
}

function showVersion() {
  const version = extension?.runtime?.getManifest?.().version;
  document.getElementById("version").textContent = version ? `v${version}` : "";
}

load().then(render);
loadStatus().then(renderStatus);
showShortcut();
showVersion();
