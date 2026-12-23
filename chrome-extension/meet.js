// Watches the Meet microphone button and reports when your mic turns on or off,
// and passes on from voices.js whether someone else is speaking.
// Event-driven: a MutationObserver fires only when the page changes.

// The mic toggle carries data-is-muted. Its label names the microphone in
// English ("Turn off microphone (ctrl + d)"); ctrl + d covers other languages.
// If Meet changes its page, this selector is the one line to update.
const MIC_BUTTON =
  '[data-is-muted][aria-label*="microphone" i], [data-is-muted][aria-label*="ctrl + d" i]';

let last = null; // "on" | "off" | "missing"; null forces a first report
let scheduled = false;

function micState() {
  const button = document.querySelector(MIC_BUTTON);
  if (!button) return "missing"; // not in a call (or Meet changed its page)
  return button.getAttribute("data-is-muted") === "false" ? "on" : "off";
}

function report(state) {
  if (state === last) return;
  last = state;
  const detail = state === "missing" ? "mic button not found" : "mic button found";
  console.debug(`pause-on-dictate: mic ${state}`);
  chrome.runtime.sendMessage({ micOn: state === "on", detail }).catch(() => {});
}

// Meet changes its page constantly; check at most every 200 ms.
function schedule() {
  if (scheduled) return;
  scheduled = true;
  setTimeout(() => {
    scheduled = false;
    report(micState());
  }, 200);
}

new MutationObserver(schedule).observe(document.documentElement, {
  subtree: true,
  childList: true,
  attributes: true,
  attributeFilter: ["data-is-muted", "aria-label"],
});
schedule();

function reportVoice(speaking) {
  chrome.runtime.sendMessage({ voice: speaking }).catch(() => {});
}

addEventListener("message", (e) => {
  if (e.source === window && typeof e.data?.pauseOnDictateVoice === "boolean")
    reportVoice(e.data.pauseOnDictateVoice);
});

addEventListener("pagehide", () => {
  report("missing");
  reportVoice(false);
});
