"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

type Education = { school: string; degree: string; field: string; start: string; end: string };
type Work = { company: string; title: string; start: string; end: string; description: string };

type Initial = {
  full_name: string;
  email: string;
  phone: string;
  location: string;
  linkedin_url: string;
  portfolio_url: string;
  headline: string;
  summary: string;
  education: Education[];
  work_experience: Work[];
  skills: string[];
  resume_url: string;
};

const emptyEdu = (): Education => ({ school: "", degree: "", field: "", start: "", end: "" });
const emptyWork = (): Work => ({ company: "", title: "", start: "", end: "", description: "" });

export function ProfileForm({ initial }: { initial: Initial }) {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();
  const supabase = createClient();

  function set<E extends keyof Initial>(key: E, value: Initial[E]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { error } = await supabase.from("profiles").upsert({
      id: user.id,
      full_name: form.full_name || null,
      email: form.email || null,
      phone: form.phone || null,
      location: form.location || null,
      linkedin_url: form.linkedin_url || null,
      portfolio_url: form.portfolio_url || null,
      headline: form.headline || null,
      summary: form.summary || null,
      education: form.education.filter((e) => e.school || e.degree),
      work_experience: form.work_experience.filter((w) => w.company || w.title),
      skills: form.skills.filter(Boolean),
      resume_url: form.resume_url || null,
      updated_at: new Date().toISOString(),
    });
    setSaving(false);
    if (error) setMessage(error.message);
    else {
      setMessage("Saved.");
      router.refresh();
    }
  }

  const label = "block text-sm font-medium text-slate-700 mb-1.5";

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <section className="card-bubble p-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Contact</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={label}>Full name</label>
            <input className="input-soft" value={form.full_name} onChange={(e) => set("full_name", e.target.value)} />
          </div>
          <div>
            <label className={label}>Email</label>
            <input type="email" className="input-soft" value={form.email} onChange={(e) => set("email", e.target.value)} />
          </div>
          <div>
            <label className={label}>Phone</label>
            <input type="tel" className="input-soft" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
          </div>
          <div>
            <label className={label}>Location (city, state/country)</label>
            <input className="input-soft" value={form.location} onChange={(e) => set("location", e.target.value)} />
          </div>
          <div>
            <label className={label}>LinkedIn URL</label>
            <input type="url" className="input-soft" value={form.linkedin_url} onChange={(e) => set("linkedin_url", e.target.value)} placeholder="https://linkedin.com/in/..." />
          </div>
          <div>
            <label className={label}>Portfolio / website</label>
            <input type="url" className="input-soft" value={form.portfolio_url} onChange={(e) => set("portfolio_url", e.target.value)} placeholder="https://..." />
          </div>
        </div>
      </section>

      <section className="card-bubble p-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Summary</h2>
        <div className="space-y-4">
          <div>
            <label className={label}>Headline (one line)</label>
            <input className="input-soft" value={form.headline} onChange={(e) => set("headline", e.target.value)} placeholder="e.g. Software Engineer | 3 years" />
          </div>
          <div>
            <label className={label}>About / summary (short paragraph)</label>
            <textarea className="input-soft" rows={4} value={form.summary} onChange={(e) => set("summary", e.target.value)} placeholder="Brief professional summary..." />
          </div>
        </div>
      </section>

      <section className="card-bubble p-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Education</h2>
        {form.education.map((edu, i) => (
          <div key={i} className="p-4 mb-4 rounded-xl border border-white/60 bg-white/50 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <input className="input-soft" placeholder="School" value={edu.school} onChange={(ev) => set("education", form.education.map((e, j) => (j === i ? { ...e, school: ev.target.value } : e)))} />
              <input className="input-soft" placeholder="Degree" value={edu.degree} onChange={(ev) => set("education", form.education.map((e, j) => (j === i ? { ...e, degree: ev.target.value } : e)))} />
              <input className="input-soft" placeholder="Field of study" value={edu.field} onChange={(ev) => set("education", form.education.map((e, j) => (j === i ? { ...e, field: ev.target.value } : e)))} />
              <input className="input-soft" placeholder="Start (e.g. 2020)" value={edu.start} onChange={(ev) => set("education", form.education.map((e, j) => (j === i ? { ...e, start: ev.target.value } : e)))} />
              <input className="input-soft" placeholder="End (e.g. 2024)" value={edu.end} onChange={(ev) => set("education", form.education.map((e, j) => (j === i ? { ...e, end: ev.target.value } : e)))} />
            </div>
            <button type="button" className="text-sm text-rose-600 hover:underline" onClick={() => set("education", form.education.filter((_, j) => j !== i))}>Remove</button>
          </div>
        ))}
        <button type="button" className="text-sm text-indigo-600 font-medium hover:underline" onClick={() => set("education", [...form.education, emptyEdu()])}>+ Add education</button>
      </section>

      <section className="card-bubble p-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Work experience</h2>
        {form.work_experience.map((work, i) => (
          <div key={i} className="p-4 mb-4 rounded-xl border border-white/60 bg-white/50 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <input className="input-soft" placeholder="Company" value={work.company} onChange={(ev) => set("work_experience", form.work_experience.map((w, j) => (j === i ? { ...w, company: ev.target.value } : w)))} />
              <input className="input-soft" placeholder="Job title" value={work.title} onChange={(ev) => set("work_experience", form.work_experience.map((w, j) => (j === i ? { ...w, title: ev.target.value } : w)))} />
              <input className="input-soft" placeholder="Start (e.g. Jan 2022)" value={work.start} onChange={(ev) => set("work_experience", form.work_experience.map((w, j) => (j === i ? { ...w, start: ev.target.value } : w)))} />
              <input className="input-soft" placeholder="End (e.g. Present)" value={work.end} onChange={(ev) => set("work_experience", form.work_experience.map((w, j) => (j === i ? { ...w, end: ev.target.value } : w)))} />
            </div>
            <textarea className="input-soft" rows={2} placeholder="Description" value={work.description} onChange={(ev) => set("work_experience", form.work_experience.map((w, j) => (j === i ? { ...w, description: ev.target.value } : w)))} />
            <button type="button" className="text-sm text-rose-600 hover:underline" onClick={() => set("work_experience", form.work_experience.filter((_, j) => j !== i))}>Remove</button>
          </div>
        ))}
        <button type="button" className="text-sm text-indigo-600 font-medium hover:underline" onClick={() => set("work_experience", [...form.work_experience, emptyWork()])}>+ Add experience</button>
      </section>

      <section className="card-bubble p-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Skills</h2>
        <div>
          <label className={label}>Comma-separated or one per line</label>
          <textarea className="input-soft" rows={3} value={form.skills.join(", ")} onChange={(e) => set("skills", e.target.value.split(/[,\n]/).map((s) => s.trim()).filter(Boolean))} placeholder="e.g. JavaScript, React, Python" />
        </div>
      </section>

      <section className="card-bubble p-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Resume</h2>
        <div>
          <label className={label}>Resume URL (upload coming soon)</label>
          <input type="url" className="input-soft" value={form.resume_url} onChange={(e) => set("resume_url", e.target.value)} placeholder="https://... or leave blank" />
        </div>
      </section>

      {message && <p className="text-sm text-slate-600">{message}</p>}
      <button type="submit" disabled={saving} className="btn-primary px-6 py-3">
        {saving ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}
