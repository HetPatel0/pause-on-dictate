// Settings. background.js reacts to changes in chrome.storage.local.
chrome.storage.local.get("mode").then(({ mode = "pause" }) => {
  document.querySelector(`input[value="${mode}"]`).checked = true;
});

for (const input of document.querySelectorAll('input[name="mode"]'))
  input.addEventListener("change", () => chrome.storage.local.set({ mode: input.value }));

const others = document.getElementById("others");
chrome.storage.local.get("others").then((s) => { others.checked = !!s.others; });
others.addEventListener("change", () => chrome.storage.local.set({ others: others.checked }));
