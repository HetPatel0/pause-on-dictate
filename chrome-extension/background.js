// Collects the mic state of every Meet tab and tells pause-on-dictate whether
// any of them has the mic on. Closing a tab counts as turning its mic off.
//
// Two modes, picked from the toolbar button (see popup.html):
//   pause  unmute pauses the music, mute resumes it
//   stop   unmute stops the music and nothing resumes it

const HOST = "com.github.soham901.pause_on_dictate";
let queue = Promise.resolve(); // apply updates one at a time

async function getMode() {
  const { mode = "pause" } = await chrome.storage.local.get("mode");
  return mode;
}

function send(on, detail, action) {
  const msg = { source: "meet", on, detail };
  if (action) msg.action = action;
  chrome.runtime.sendNativeMessage(HOST, msg, (reply) => {
    if (chrome.runtime.lastError || !reply?.ok)
      console.warn("pause-on-dictate:", chrome.runtime.lastError?.message || reply?.error);
  });
}

// Tell the service about the mic, given whether it was on before.
async function apply(wasOn, isOn, detail) {
  if ((await getMode()) === "stop") {
    // Only the moment you unmute matters: stop once, then stay quiet so music
    // you start again yourself keeps playing while you talk.
    if (isOn && !wasOn) send(true, detail, "stop");
    else if (!isOn && wasOn) send(false, detail);
  } else {
    send(isOn, detail);
  }
}

function setTab(tabId, on, detail) {
  queue = queue.then(async () => {
    // Session storage survives the service worker being put to sleep.
    const { tabs = {} } = await chrome.storage.session.get("tabs");
    const known = tabId in tabs;
    const wasOn = Object.keys(tabs).length > 0;
    if (on) tabs[tabId] = true;
    else delete tabs[tabId];
    await chrome.storage.session.set({ tabs });
    // A closed tab that never had its mic on: nothing to say.
    if (detail === undefined && !known) return;
    await apply(wasOn, Object.keys(tabs).length > 0, detail ?? "Meet tab closed");
  });
}

function showMode(mode) {
  const name = mode === "stop" ? "icon-stop" : "icon";
  chrome.action.setIcon({
    path: Object.fromEntries([16, 32, 48, 128].map((n) => [n, `${name}-${n}.png`])),
  });
  chrome.action.setTitle({
    title: mode === "stop"
      ? "pause-on-dictate: unmuting stops the music"
      : "pause-on-dictate: music pauses while you're unmuted",
  });
}

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (sender.tab && typeof msg.micOn === "boolean")
    setTab(sender.tab.id, msg.micOn, String(msg.detail || ""));
});

chrome.tabs.onRemoved.addListener((tabId) => setTab(tabId, false));

// Mode switched mid-call while unmuted: apply the new mode right away.
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local" || !changes.mode) return;
  const mode = changes.mode.newValue;
  showMode(mode);
  queue = queue.then(async () => {
    const { tabs = {} } = await chrome.storage.session.get("tabs");
    if (Object.keys(tabs).length === 0) return;
    if (mode === "stop") send(true, "mode changed to stop", "stop");
    else send(true, "mode changed to pause");
  });
});

getMode().then(showMode);
