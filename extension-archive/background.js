const DEFAULT_API_BASE = "http://localhost:3000";

async function getStorage() {
  const { postai_userId, postai_apiBase } = await chrome.storage.local.get([
    "postai_userId",
    "postai_apiBase",
  ]);
  const userId = postai_userId || "user_" + Math.random().toString(36).slice(2, 12);
  if (!postai_userId) await chrome.storage.local.set({ postai_userId: userId });
  return { userId, apiBase: postai_apiBase || DEFAULT_API_BASE };
}

// Record page visits as lightweight memory (like Dex monitoring)
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== "complete" || !tab.url) return;
  const url = new URL(tab.url);
  if (["chrome:", "chrome-extension:"].some((p) => tab.url.startsWith(p))) return;
  const { userId, apiBase } = await getStorage();
  const title = tab.title || url.hostname;
  const content = `Visited: ${title} (${url.href})`;
  try {
    await fetch(`${apiBase}/api/memory`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        type: "browser",
        content,
        source: tab.url,
      }),
    });
  } catch (_) {}
});

// Handle fill request from content script
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === "POSTAI_FILL") {
    (async () => {
      const { userId, apiBase } = await getStorage();
      try {
        const res = await fetch(`${apiBase}/api/fill`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            question: msg.question,
            maxLength: msg.maxLength,
          }),
        });
        const data = await res.json();
        if (data.text) sendResponse({ ok: true, text: data.text });
        else sendResponse({ ok: false, error: data.error || "No response" });
      } catch (e) {
        sendResponse({ ok: false, error: e.message });
      }
    })();
    return true;
  }
});
