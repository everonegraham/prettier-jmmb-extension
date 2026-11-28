/*
 * Prettier JMMB: background worker.
 *
 * Its only job is to switch privacy mode on and off. It never runs code in
 * the bank's pages and never reads them. Privacy mode is a set of rules in
 * styles/jmmb.css that apply while the page's root element carries the
 * --pj-privacy custom property; this worker adds or removes the one-line
 * stylesheet that sets it.
 *
 * Two mechanisms, because each covers what the other cannot:
 *
 *   1. A registered content stylesheet, so pages opened or reloaded while
 *      privacy mode is on are blurred before they first paint.
 *   2. insertCSS / removeCSS on tabs that are already open, so the switch
 *      takes effect at once. Chrome cannot take back a stylesheet it applied
 *      at page load, so the live value is inserted as an !important
 *      declaration, which outranks the registered one. That is also how
 *      "off" is expressed on a tab that loaded with it on.
 *
 * After each switch the worker saves what happened to the open tabs, and the
 * settings popup shows it, so a tab that could not be updated is not silent.
 */

const ORIGIN = "https://moneyline.jmmb.com/";
const HOSTS = [`${ORIGIN}*`];
const DEFAULTS = { privacy: false, peek: false };

const GATE_ID = "privacy-gate";
const GATE_FILES = {
  on: "styles/privacy-on.css",
  peek: "styles/privacy-peek.css",
};

const MODES = ["off", "on", "peek"];
const liveCss = (mode) => `:root { --pj-privacy: ${mode} !important; }`;

function modeOf(settings) {
  if (!settings.privacy) return "off";
  return settings.peek ? "peek" : "on";
}

async function syncRegistration(mode) {
  const existing = await chrome.scripting.getRegisteredContentScripts({ ids: [GATE_ID] });
  if (existing.length > 0) {
    await chrome.scripting.unregisterContentScripts({ ids: [GATE_ID] });
  }
  if (mode === "off") return;
  await chrome.scripting.registerContentScripts([
    {
      id: GATE_ID,
      matches: HOSTS,
      css: [GATE_FILES[mode]],
      runAt: "document_start",
      allFrames: true,
    },
  ]);
}

async function syncOpenTabs(mode) {
  // Only tabs this extension has host access to report their address.
  const tabs = (await chrome.tabs.query({})).filter(
    (tab) => typeof tab.url === "string" && tab.url.startsWith(ORIGIN)
  );
  let failed = 0;
  let error = "";

  await Promise.all(
    tabs.map(async (tab) => {
      const target = { tabId: tab.id, allFrames: true };

      // Clear whichever value was inserted last. Each removal stands alone:
      // one that fails must not stop the new value from going in. The USER
      // variants are what version 0.5.0 inserted.
      for (const other of MODES) {
        for (const origin of ["AUTHOR", "USER"]) {
          try {
            await chrome.scripting.removeCSS({ target, css: liveCss(other), origin });
          } catch {
            // Nothing to remove, or a frame that cannot be reached.
          }
        }
      }

      try {
        await chrome.scripting.insertCSS({ target, css: liveCss(mode) });
      } catch (reason) {
        // A tab can be discarded, mid-navigation, or showing an error page.
        failed += 1;
        error = String(reason?.message ?? reason);
        console.warn("Prettier JMMB: could not update tab", tab.id, reason);
      }
    })
  );

  return { tabs: tabs.length, failed, error };
}

async function syncBadge(mode) {
  const on = mode !== "off";
  await chrome.action.setBadgeBackgroundColor({ color: "#1f1b18" });
  await chrome.action.setBadgeText({ text: on ? "on" : "" });
  await chrome.action.setTitle({
    title: on ? "Prettier JMMB: privacy mode is on" : "Prettier JMMB",
  });
}

async function apply() {
  const settings = await chrome.storage.local.get(DEFAULTS);
  const mode = modeOf(settings);
  await syncRegistration(mode);
  const result = await syncOpenTabs(mode);
  await syncBadge(mode);
  await chrome.storage.local.set({ status: { mode, ...result, at: Date.now() } });
}

// Run one at a time: two settings can change in quick succession, and
// overlapping runs would try to register the same stylesheet twice.
let queue = Promise.resolve();
function schedule() {
  queue = queue.then(apply).catch((error) => {
    console.error("Prettier JMMB: could not apply privacy mode", error);
  });
}

chrome.runtime.onInstalled.addListener(schedule);
chrome.runtime.onStartup.addListener(schedule);

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && ("privacy" in changes || "peek" in changes)) schedule();
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "toggle-privacy") return;
  const settings = await chrome.storage.local.get(DEFAULTS);
  await chrome.storage.local.set({ privacy: !settings.privacy });
});
