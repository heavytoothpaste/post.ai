"use client";

import { useState } from "react";
import { getUserId, getApiBase } from "@/lib/user";

export default function FillPage() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [copied, setCopied] = useState(false);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    const q = question.trim();
    if (!q) return;
    setStatus("loading");
    setErrorMessage("");
    setAnswer("");
    const userId = getUserId();
    const base = getApiBase() || (typeof window !== "undefined" ? window.location.origin : "");
    try {
      const res = await fetch(`${base}/api/fill`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, question: q }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setErrorMessage(data?.error || "Request failed");
        return;
      }
      if (data.text) {
        setAnswer(data.text);
        setStatus("done");
      } else {
        setStatus("error");
        setErrorMessage("No answer returned");
      }
    } catch (e) {
      setStatus("error");
      setErrorMessage(e instanceof Error ? e.message : "Network error");
    }
  }

  async function handleCopy() {
    if (!answer) return;
    try {
      await navigator.clipboard.writeText(answer);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrorMessage("Copy failed");
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-2xl font-bold text-white mb-2">Fill</h1>
      <p className="text-slate-400 mb-8">
        Paste the application question below. Post.ai will generate an answer from your profile. Copy it into the job form.
      </p>

      <form onSubmit={handleGenerate} className="space-y-4">
        <div>
          <label htmlFor="question" className="block text-sm font-medium text-slate-300 mb-1.5">
            Application question
          </label>
          <textarea
            id="question"
            rows={3}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder='e.g. "Tell us about yourself" or "Why do you want to join us?"'
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            disabled={status === "loading"}
          />
        </div>
        <button
          type="submit"
          disabled={status === "loading" || !question.trim()}
          className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-60 transition"
        >
          {status === "loading" ? "Generating…" : "Generate answer"}
        </button>
      </form>

      {status === "error" && (
        <p className="mt-4 text-sm text-amber-400">{errorMessage}</p>
      )}

      {answer && (
        <div className="mt-8 rounded-xl border border-slate-700 bg-slate-900/50 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-slate-400">Generated answer</span>
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-md bg-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-600 transition"
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <p className="text-slate-200 whitespace-pre-wrap text-sm leading-relaxed">{answer}</p>
        </div>
      )}
    </main>
  );
}
