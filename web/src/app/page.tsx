import Link from "next/link";

export default function Home() {
  return (
    <main className="relative overflow-hidden">
      {/* Hero */}
      <section className="relative min-h-screen flex flex-col items-center justify-center p-8">
        <div
          className="bubble-bg w-[480px] h-[480px] -top-40 -right-40"
          style={{ background: "radial-gradient(circle, var(--bubble-1) 0%, transparent 70%)" }}
        />
        <div
          className="bubble-bg w-[400px] h-[400px] top-1/2 -left-32"
          style={{ background: "radial-gradient(circle, var(--bubble-2) 0%, transparent 70%)" }}
        />
        <div
          className="bubble-bg w-[360px] h-[360px] bottom-20 right-1/4"
          style={{ background: "radial-gradient(circle, var(--bubble-3) 0%, transparent 70%)" }}
        />

        <div className="relative z-10 text-center max-w-lg">
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-800 mb-3 tracking-tight">
            post.ai
          </h1>
          <p className="text-slate-600 mb-10 text-lg leading-relaxed">
            Personalized AI for job applications. Set up your profile here, then use the desktop app to fill fields with one click.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/login" className="btn-primary">
              Sign in
            </Link>
            <Link href="/signup" className="btn-ghost">
              Create account
            </Link>
            <a href="#" className="btn-ghost">
              Download desktop app
            </a>
          </div>
        </div>
      </section>

      {/* Product descriptions — minimal, scroll down */}
      <section className="relative z-10 max-w-2xl mx-auto px-6 py-24 space-y-20">
        <div>
          <h2 className="text-xl font-semibold text-slate-800 mb-2">Personalized answers</h2>
          <p className="text-slate-600 leading-relaxed">
            Post.ai uses your resume, connections, and tone to generate application answers that sound like you.
          </p>
        </div>
        <div>
          <h2 className="text-xl font-semibold text-slate-800 mb-2">Connect your data</h2>
          <p className="text-slate-600 leading-relaxed">
            Link Gmail, ChatGPT, Slack, Notion, and more. Your data stays in your control and powers better answers.
          </p>
        </div>
        <div>
          <h2 className="text-xl font-semibold text-slate-800 mb-2">One-click fill</h2>
          <p className="text-slate-600 leading-relaxed">
            Use the desktop app to fill any field on a job application—click into the field, then Fill. No copy-paste.
          </p>
        </div>
      </section>

      <section className="border-t border-white/40 py-12">
        <div className="max-w-lg mx-auto px-6 text-center">
          <p className="text-slate-600 mb-6">Get started in minutes.</p>
          <Link href="/signup" className="btn-primary">
            Create account
          </Link>
        </div>
      </section>
    </main>
  );
}
