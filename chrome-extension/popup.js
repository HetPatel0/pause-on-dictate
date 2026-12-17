// Mode switch. background.js reacts to the change in chrome.storage.local.
chrome.storage.local.get("mode").then(({ mode = "pause" }) => {
  document.querySelector(`input[value="${mode}"]`).checked = true;
});

for (const input of document.querySelectorAll('input[name="mode"]'))
  input.addEventListener("change", () => chrome.storage.local.set({ mode: input.value }));
