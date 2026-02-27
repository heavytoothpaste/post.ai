import Link from "next/link";
import { CONNECTED_APPS } from "@/lib/connected-apps";

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="card-bubble card-bubble-hover p-6 h-full flex flex-col">
      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-100 to-violet-100 flex items-center justify-center text-indigo-600 mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-slate-800 mb-2">{title}</h3>
      <p className="text-slate-600 text-sm leading-relaxed flex-1">{description}</p>
    </div>
  );
}

export default function Home() {
  return (
    <main className="relative overflow-hidden">
      {/* Top nav */}
      <nav className="relative z-20 flex items-center justify-between max-w-5xl mx-auto px-6 py-5">
        <Link href="/" className="text-xl font-bold text-slate-800 tracking-tight">
          post.ai
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition">
            Sign in
          </Link>
          <Link href="/signup" className="btn-primary text-sm py-2 px-4">
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-[85vh] flex flex-col items-center justify-center px-6 pt-8 pb-20">
        <div
          className="bubble-bg w-[520px] h-[520px] -top-48 -right-32 opacity-95"
          style={{ background: "radial-gradient(circle, var(--bubble-1) 0%, transparent 65%)" }}
        />
        <div
          className="bubble-bg w-[420px] h-[420px] top-1/2 -left-40 opacity-95"
          style={{ background: "radial-gradient(circle, var(--bubble-2) 0%, transparent 65%)" }}
        />
        <div
          className="bubble-bg w-[380px] h-[380px] bottom-10 right-1/3 opacity-90"
          style={{ background: "radial-gradient(circle, var(--bubble-3) 0%, transparent 65%)" }}
        />

        <div className="relative z-10 text-center max-w-2xl">
          <p className="text-indigo-600 font-medium text-sm uppercase tracking-wider mb-4">
            Job applications, done with you
          </p>
          <h1 className="text-4xl sm:text-6xl font-bold text-slate-800 mb-5 tracking-tight leading-tight">
            Your profile.
            <br />
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              One-click fill.
            </span>
          </h1>
          <p className="text-slate-600 text-lg sm:text-xl leading-relaxed mb-10 max-w-xl mx-auto">
            Connect your resume and apps. Use the desktop agent to fill any application field in your voice—no copy-paste.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/signup" className="btn-primary px-8 py-3.5 text-base">
              Create free account
            </Link>
            <a href="#" className="btn-ghost px-8 py-3.5 text-base">
              Download desktop app
            </a>
          </div>
        </div>
      </section>

      {/* Works with */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 py-16">
        <p className="text-center text-slate-600 font-medium mb-8">
          Works with the apps you already use
        </p>
        <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-12">
          {CONNECTED_APPS.map((app) => (
            <div key={app.id} className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-xl bg-white/80 shadow-sm flex items-center justify-center overflow-hidden border border-slate-100">
                <img src={app.logoUrl} alt="" className="w-8 h-8 object-contain" />
              </div>
              <span className="text-xs font-medium text-slate-500">{app.name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Features grid */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-3">
            Built for how you apply
          </h2>
          <p className="text-slate-600 max-w-xl mx-auto">
            One profile, your connected data, and a small desktop app. That’s all it takes.
          </p>
        </div>
        <div className="grid sm:grid-cols-3 gap-6">
          <FeatureCard
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            }
            title="Personalized answers"
            description="Post.ai uses your resume, connected apps, and chosen tone to generate answers that sound like you—honest and on-brand."
          />
          <FeatureCard
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
            }
            title="Connect your data"
            description="Link Gmail, ChatGPT, Slack, Notion, Calendar, and more. Your data stays in your control and powers better, relevant answers."
          />
          <FeatureCard
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
              </svg>
            }
            title="One-click fill"
            description="Open any job application. Click into a field, hit Fill in the desktop app, and the answer is pasted—no switching tabs or copy-paste."
          />
        </div>
      </section>

      {/* How it works */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 py-16">
        <div className="card-bubble p-8 sm:p-10">
          <h2 className="text-xl font-bold text-slate-800 mb-6 text-center">
            How it works
          </h2>
          <div className="grid sm:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 font-bold flex items-center justify-center mx-auto mb-3 text-sm">
                1
              </div>
              <h3 className="font-semibold text-slate-800 mb-1">Set up your profile</h3>
              <p className="text-slate-600 text-sm">Add your resume basics and connect the apps you use.</p>
            </div>
            <div className="text-center">
              <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 font-bold flex items-center justify-center mx-auto mb-3 text-sm">
                2
              </div>
              <h3 className="font-semibold text-slate-800 mb-1">Install the desktop app</h3>
              <p className="text-slate-600 text-sm">Runs in the background with a small Fill overlay.</p>
            </div>
            <div className="text-center">
              <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 font-bold flex items-center justify-center mx-auto mb-3 text-sm">
                3
              </div>
              <h3 className="font-semibold text-slate-800 mb-1">Fill as you apply</h3>
              <p className="text-slate-600 text-sm">Click any field, tap Fill, and paste your answer in one click.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative z-10 border-t border-white/50 py-20">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <h2 className="text-2xl font-bold text-slate-800 mb-3">
            Get started in minutes
          </h2>
          <p className="text-slate-600 mb-8">
            Create an account, add your profile, and connect your first app. No credit card required.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/signup" className="btn-primary px-8 py-3.5 text-base">
              Create free account
            </Link>
            <Link href="/login" className="btn-ghost px-8 py-3.5 text-base">
              Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/40 py-8">
        <div className="max-w-5xl mx-auto px-6 flex flex-wrap items-center justify-between gap-4">
          <span className="text-sm text-slate-500">post.ai</span>
          <div className="flex gap-6 text-sm text-slate-500">
            <Link href="/login" className="hover:text-slate-700 transition">Sign in</Link>
            <Link href="/signup" className="hover:text-slate-700 transition">Sign up</Link>
            <a href="#" className="hover:text-slate-700 transition">Desktop app</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
