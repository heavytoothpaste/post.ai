const DEFAULT_API_BASE = "http://localhost:3000";
const STORAGE_KEYS = { userId: "postai_userId", apiBase: "postai_apiBase" };

async function getUserId() {
  let { postai_userId } = await chrome.storage.local.get("postai_userId");
  if (!postai_userId) {
    postai_userId = "user_" + Math.random().toString(36).slice(2, 12);
    await chrome.storage.local.set({ postai_userId });
  }
  return postai_userId;
}

async function getApiBase() {
  const { postai_apiBase } = await chrome.storage.local.get("postai_apiBase");
  return postai_apiBase || DEFAULT_API_BASE;
}

async function loadForm() {
  const userId = await getUserId();
  const apiBase = await getApiBase();
  document.getElementById("apiBase").value = apiBase;

  try {
    const res = await fetch(`${apiBase}/api/profile?userId=${encodeURIComponent(userId)}`);
    if (res.ok) {
      const profile = await res.json();
      document.getElementById("gmailSummary").value = profile.gmailSummary || "";
      document.getElementById("chatgptSummary").value = profile.chatgptSummary || "";
      document.getElementById("profileStatus").textContent =
        (profile.gmailSummary || profile.chatgptSummary) ? "Saved. Post.ai can use this context." : "Not set up yet. Add Gmail and ChatGPT context above.";
      document.getElementById("profileStatus").classList.toggle("saved", !!(profile.gmailSummary || profile.chatgptSummary));
    }
    const memRes = await fetch(`${apiBase}/api/memory?userId=${encodeURIComponent(userId)}&limit=5`);
    if (memRes.ok) {
      const { memories } = await memRes.json();
      document.getElementById("memoryCount").textContent =
        memories.length > 0 ? `${memories.length}+ memories stored from your browsing.` : "No browsing memories yet.";
    }
  } catch (e) {
    document.getElementById("profileStatus").textContent = "Could not reach backend. Start the Next.js server (npm run dev).";
  }
}

async function saveProfile() {
  const userId = await getUserId();
  const apiBase = (document.getElementById("apiBase").value || DEFAULT_API_BASE).replace(/\/$/, "");
  await chrome.storage.local.set({ postai_apiBase: apiBase });

  const gmailSummary = document.getElementById("gmailSummary").value.trim();
  const chatgptSummary = document.getElementById("chatgptSummary").value.trim();

  try {
    const res = await fetch(`${apiBase}/api/profile`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, gmailSummary, chatgptSummary }),
    });
    if (res.ok) {
      document.getElementById("profileStatus").textContent = "Saved. Post.ai can use this context.";
      document.getElementById("profileStatus").classList.add("saved");
    } else {
      document.getElementById("profileStatus").textContent = "Save failed. Check API URL.";
    }
  } catch (e) {
    document.getElementById("profileStatus").textContent = "Could not reach backend. Start the Next.js server.";
  }
}

document.getElementById("saveProfile").addEventListener("click", saveProfile);
document.getElementById("apiBase").addEventListener("blur", () => {
  const v = document.getElementById("apiBase").value.trim();
  if (v) chrome.storage.local.set({ postai_apiBase: v.replace(/\/$/, "") });
});

loadForm();
