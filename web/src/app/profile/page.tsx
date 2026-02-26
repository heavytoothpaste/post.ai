import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "./profile-form";

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .single();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-2">Job application profile</h1>
      <p className="text-slate-600 mb-8">
        Fill out the basics that most job and internship applications need. Post.ai uses this to fill applications for you.
      </p>
      <ProfileForm
        initial={{
          full_name: profile?.full_name ?? "",
          email: profile?.email ?? user?.email ?? "",
          phone: profile?.phone ?? "",
          location: profile?.location ?? "",
          linkedin_url: profile?.linkedin_url ?? "",
          portfolio_url: profile?.portfolio_url ?? "",
          headline: profile?.headline ?? "",
          summary: profile?.summary ?? "",
          education: ((profile?.education as unknown[]) ?? []).length ? (profile?.education as { school: string; degree: string; field: string; start: string; end: string }[]) : [{ school: "", degree: "", field: "", start: "", end: "" }],
          work_experience: ((profile?.work_experience as unknown[]) ?? []).length ? (profile?.work_experience as { company: string; title: string; start: string; end: string; description: string }[]) : [{ company: "", title: "", start: "", end: "", description: "" }],
          skills: (profile?.skills as string[]) ?? [],
          resume_url: profile?.resume_url ?? "",
        }}
      />
    </div>
  );
}
