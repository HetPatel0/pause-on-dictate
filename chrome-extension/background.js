// Collects the mic state of every Meet tab and tells pause-on-dictate whether
// any of them has the mic on. Closing a tab counts as turning its mic off.

const HOST = "com.github.soham901.pause_on_dictate";
let queue = Promise.resolve(); // apply updates one at a time

function send(on, detail) {
  chrome.runtime.sendNativeMessage(HOST, { source: "meet", on, detail }, (reply) => {
    if (chrome.runtime.lastError || !reply?.ok)
      console.warn("pause-on-dictate:", chrome.runtime.lastError?.message || reply?.error);
  });
}

function setTab(tabId, on, detail) {
  queue = queue.then(async () => {
    // Session storage survives the service worker being put to sleep.
    const { tabs = {} } = await chrome.storage.session.get("tabs");
    const known = tabId in tabs;
    if (on) tabs[tabId] = true;
    else delete tabs[tabId];
    await chrome.storage.session.set({ tabs });
    // A closed tab that never had its mic on: nothing to say.
    if (detail === undefined && !known) return;
    send(Object.keys(tabs).length > 0, detail ?? "Meet tab closed");
  });
}

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (sender.tab && typeof msg.micOn === "boolean")
    setTab(sender.tab.id, msg.micOn, String(msg.detail || ""));
});

chrome.tabs.onRemoved.addListener((tabId) => setTab(tabId, false));
