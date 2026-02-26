import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-bold text-white mb-2">Welcome to post.ai</h1>
      <p className="text-slate-400 mb-8">
        An AI agent that retains memory per device. Export your Gmail and ChatGPT data, then use Fill to get answers that sound like you.
      </p>

      <div className="space-y-6">
        <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
          <h2 className="text-lg font-semibold text-white mb-2">Get started</h2>
          <ol className="list-decimal list-inside space-y-2 text-slate-300">
            <li>
              <Link href="/profile" className="text-emerald-400 hover:underline">
                Set up your profile
              </Link>{" "}
              — follow the prompts to download your Gmail and ChatGPT data, then paste summaries so the agent knows you.
            </li>
            <li>
              <Link href="/fill" className="text-emerald-400 hover:underline">
                Use Fill
              </Link>{" "}
              — paste the application question and get an answer to copy into the form. The agent remembers recent Q&A for consistency.
            </li>
          </ol>
        </section>

        <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
          <h2 className="text-lg font-semibold text-white mb-2">Memory per device</h2>
          <p className="text-slate-400 text-sm leading-relaxed">
            Data is stored locally on this device (in <code className="text-slate-500">data/</code>). The agent keeps your profile, retained memories, and recent application Q&A so answers stay consistent across sessions.
          </p>
        </section>
      </div>

      <div className="mt-10 flex gap-3">
        <Link
          href="/profile"
          className="rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-600 transition"
        >
          Set up profile
        </Link>
        <Link
          href="/fill"
          className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-500 transition"
        >
          Fill a question
        </Link>
      </div>
    </main>
  );
}
