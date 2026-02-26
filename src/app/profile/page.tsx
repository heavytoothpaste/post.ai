"use client";

import { useEffect, useState } from "react";
import { getUserId, getApiBase, setApiBase } from "@/lib/user";

const GMAIL_TAKEOUT_URL = "https://takeout.google.com";
const CHATGPT_DATA_CONTROLS_URL = "https://chatgpt.com/#settings/DataControls";

export default function ProfilePage() {
  const [gmailSummary, setGmailSummary] = useState("");
  const [chatgptSummary, setChatgptSummary] = useState("");
  const [apiBase, setApiBaseInput] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");
  const [showGmailSteps, setShowGmailSteps] = useState(false);
  const [showChatGPTSteps, setShowChatGPTSteps] = useState(false);

  useEffect(() => {
    const base = getApiBase() || (typeof window !== "undefined" ? window.location.origin : "");
    setApiBaseInput(base);
    loadProfile();
  }, []);

  async function loadProfile() {
    const userId = getUserId();
    const base = getApiBase() || window.location.origin;
    try {
      const res = await fetch(`${base}/api/profile?userId=${encodeURIComponent(userId)}`);
      if (res.ok) {
        const profile = await res.json();
        setGmailSummary(profile.gmailSummary || "");
        setChatgptSummary(profile.chatgptSummary || "");
      }
    } catch {
      setMessage("Could not load profile. Using this app at the same origin as the API.");
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    const userId = getUserId();
    const base = (apiBase || window.location.origin).replace(/\/$/, "");
    setApiBase(base);
    setApiBaseInput(base);
    try {
      const res = await fetch(`${base}/api/profile`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          gmailSummary: gmailSummary.trim(),
          chatgptSummary: chatgptSummary.trim(),
        }),
      });
      if (res.ok) {
        setStatus("saved");
        setMessage("Profile saved. Post.ai will use this context when filling answers.");
      } else {
        setStatus("error");
        setMessage("Save failed. Check that the API is running and API URL is correct.");
      }
    } catch {
      setStatus("error");
      setMessage("Could not reach the API. Is the server running?");
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-2xl font-bold text-white mb-2">Profile</h1>
      <p className="text-slate-400 mb-8">
        Post.ai keeps memory per device. Add your data so the agent can fill applications in your voice.
      </p>

      {/* Pickle-style: prompt to download Gmail & ChatGPT data */}
      <section className="mb-10 rounded-xl border border-slate-700 bg-slate-900/60 p-5">
        <h2 className="text-lg font-semibold text-white mb-3">Import your data (recommended)</h2>
        <p className="text-slate-400 text-sm mb-4">
          Download your Gmail and ChatGPT data from the sources below, then paste a summary or paste exported content into the fields further down. Your data stays on this device and is used only to personalize answers.
        </p>

        <div className="space-y-3">
          <div className="rounded-lg border border-slate-700 bg-slate-800/50 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowGmailSteps(!showGmailSteps)}
              className="w-full flex items-center justify-between px-4 py-3 text-left text-slate-200 hover:bg-slate-700/50 transition"
            >
              <span className="font-medium">Gmail</span>
              <span className="text-slate-500">{showGmailSteps ? "−" : "+"}</span>
            </button>
            {showGmailSteps && (
              <div className="px-4 pb-4 pt-0 text-sm text-slate-400 border-t border-slate-700">
                <ol className="list-decimal list-inside space-y-2 mt-3">
                  <li>Go to <a href={GMAIL_TAKEOUT_URL} target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline">Google Takeout</a> and sign in.</li>
                  <li>Select <strong>Mail</strong> (Gmail). Uncheck other products if you only want email.</li>
                  <li>Click <strong>Next step</strong> → choose &quot;Export once&quot; → <strong>Create export</strong>.</li>
                  <li>When the export is ready, download the ZIP (link is emailed to you).</li>
                  <li>Paste a summary of your email history below, or paste key excerpts from the export.</li>
                </ol>
              </div>
            )}
          </div>

          <div className="rounded-lg border border-slate-700 bg-slate-800/50 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowChatGPTSteps(!showChatGPTSteps)}
              className="w-full flex items-center justify-between px-4 py-3 text-left text-slate-200 hover:bg-slate-700/50 transition"
            >
              <span className="font-medium">ChatGPT</span>
              <span className="text-slate-500">{showChatGPTSteps ? "−" : "+"}</span>
            </button>
            {showChatGPTSteps && (
              <div className="px-4 pb-4 pt-0 text-sm text-slate-400 border-t border-slate-700">
                <ol className="list-decimal list-inside space-y-2 mt-3">
                  <li>Open <a href={CHATGPT_DATA_CONTROLS_URL} target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline">ChatGPT → Settings → Data Controls</a>.</li>
                  <li>Under <strong>Export data</strong>, click <strong>Export</strong>.</li>
                  <li>Confirm the export. Check your email for the download link (expires in 24 hours).</li>
                  <li>Download the ZIP and open the included chat history if you like.</li>
                  <li>Paste a summary of your ChatGPT usage or paste exported content below.</li>
                </ol>
              </div>
            )}
          </div>
        </div>
      </section>

      <form onSubmit={handleSave} className="space-y-6">
        <div>
          <label htmlFor="gmail" className="block text-sm font-medium text-slate-300 mb-1.5">
            Gmail / email context
          </label>
          <textarea
            id="gmail"
            rows={4}
            value={gmailSummary}
            onChange={(e) => setGmailSummary(e.target.value)}
            placeholder="Paste a summary from your Gmail export, or describe your professional communication style and key contacts..."
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label htmlFor="chatgpt" className="block text-sm font-medium text-slate-300 mb-1.5">
            ChatGPT / interests
          </label>
          <textarea
            id="chatgpt"
            rows={4}
            value={chatgptSummary}
            onChange={(e) => setChatgptSummary(e.target.value)}
            placeholder="Paste a summary from your ChatGPT export, or describe your interests, projects, and how you usually write..."
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label htmlFor="apiBase" className="block text-sm font-medium text-slate-300 mb-1.5">
            API URL
          </label>
          <input
            id="apiBase"
            type="text"
            value={apiBase}
            onChange={(e) => setApiBaseInput(e.target.value)}
            placeholder={typeof window !== "undefined" ? window.location.origin : "https://..."}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
          <p className="mt-1 text-xs text-slate-500">Leave default when using this app and API on the same host.</p>
        </div>

        {message && (
          <p className={`text-sm ${status === "saved" ? "text-emerald-400" : "text-amber-400"}`}>
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={status === "loading"}
          className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-60 transition"
        >
          {status === "loading" ? "Saving…" : "Save profile"}
        </button>
      </form>
    </main>
  );
}
