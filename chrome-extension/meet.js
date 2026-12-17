// Watches the Meet microphone button and reports when your mic turns on or off.
// Event-driven: a MutationObserver fires only when the page changes.

// The mic toggle carries data-is-muted. Its label names the microphone in
// English ("Turn off microphone (ctrl + d)"); ctrl + d covers other languages.
// If Meet changes its page, this selector is the one line to update.
const MIC_BUTTON =
  '[data-is-muted][aria-label*="microphone" i], [data-is-muted][aria-label*="ctrl + d" i]';

let last = false;
let scheduled = false;

function micOn() {
  const button = document.querySelector(MIC_BUTTON);
  // No button means the call has ended (or not loaded): treat the mic as off.
  return button !== null && button.getAttribute("data-is-muted") === "false";
}

function report(on) {
  if (on === last) return;
  last = on;
  chrome.runtime.sendMessage({ micOn: on }).catch(() => {});
}

// Meet changes its page constantly; check at most every 200 ms.
function schedule() {
  if (scheduled) return;
  scheduled = true;
  setTimeout(() => {
    scheduled = false;
    report(micOn());
  }, 200);
}

new MutationObserver(schedule).observe(document.documentElement, {
  subtree: true,
  childList: true,
  attributes: true,
  attributeFilter: ["data-is-muted", "aria-label"],
});
schedule();

addEventListener("pagehide", () => report(false));
