// Collects the mic state of every Meet tab and tells pause-on-dictate whether
// any of them has the mic on. Closing a tab counts as turning its mic off.

const HOST = "com.github.soham901.pause_on_dictate";
let queue = Promise.resolve(); // apply updates one at a time

function setTab(tabId, on) {
  queue = queue.then(async () => {
    // Session storage survives the service worker being put to sleep.
    const { tabs = {} } = await chrome.storage.session.get("tabs");
    const wasOn = Object.keys(tabs).length > 0;
    if (on) tabs[tabId] = true;
    else delete tabs[tabId];
    await chrome.storage.session.set({ tabs });
    const anyOn = Object.keys(tabs).length > 0;
    if (anyOn === wasOn) return; // e.g. a non-Meet tab closed: nothing to say
    chrome.runtime.sendNativeMessage(HOST, { source: "meet", on: anyOn }, (reply) => {
      if (chrome.runtime.lastError || !reply?.ok)
        console.warn("pause-on-dictate:", chrome.runtime.lastError?.message || reply?.error);
    });
  });
}

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (sender.tab && typeof msg.micOn === "boolean") setTab(sender.tab.id, msg.micOn);
});

chrome.tabs.onRemoved.addListener((tabId) => setTab(tabId, false));
