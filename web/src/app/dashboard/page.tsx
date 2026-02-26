import { createClient } from "@/lib/supabase/server";
import { ConnectionsGrid } from "./connections-grid";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: connections } = await supabase
    .from("connections")
    .select("provider, status, connected_at");

  const list = connections ?? [];

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-2">Dashboard</h1>
      <p className="text-slate-600 mb-8">
        Connect accounts so post.ai can personalize your application answers.
      </p>
      <ConnectionsGrid key={list.map((c) => `${c.provider}-${c.status}`).join(",")} initialConnections={list} />
    </div>
  );
}
