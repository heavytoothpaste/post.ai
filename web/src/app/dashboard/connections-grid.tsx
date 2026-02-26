"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { PROVIDERS, type ProviderId } from "./providers";

type ConnectionRow = {
  provider: string;
  status: string;
  connected_at: string | null;
};

function AppLogo({ providerId }: { providerId: string }) {
  const p = PROVIDERS.find((x) => x.id === providerId);
  if (!p) return null;
  return (
    <div
      className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-semibold text-lg flex-shrink-0"
      style={{ background: p.color }}
    >
      {p.letter.length > 1 ? <span className="text-xs">{p.letter}</span> : p.letter}
    </div>
  );
}

export function ConnectionsGrid({
  initialConnections,
}: {
  initialConnections: ConnectionRow[];
}) {
  const [connections, setConnections] = useState(initialConnections);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  const connected = connections.filter((c) => c.status === "connected");
  const connectedIds = new Set(connected.map((c) => c.provider));

  async function addConnection(providerId: ProviderId) {
    setLoading(providerId);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data: row } = await supabase
      .from("connections")
      .upsert(
        { user_id: user.id, provider: providerId, status: "connected", connected_at: new Date().toISOString() },
        { onConflict: "user_id,provider" }
      )
      .select()
      .single();
    if (row) setConnections((c) => [...c.filter((x) => x.provider !== providerId), row]);
    setLoading(null);
    setShowAddModal(false);
    router.refresh();
  }

  async function removeConnection(providerId: string) {
    setLoading(providerId);
    await supabase
      .from("connections")
      .update({ status: "disconnected", connected_at: null })
      .eq("provider", providerId);
    setConnections((c) => c.map((x) => (x.provider === providerId ? { ...x, status: "disconnected" } : x)));
    setLoading(null);
    router.refresh();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-slate-600 text-sm">
          {connected.length === 0 ? "No connections yet." : `${connected.length} connected`}
        </p>
        <button type="button" onClick={() => setShowAddModal(true)} className="btn-primary py-2 px-4 text-sm">
          Add connection
        </button>
      </div>

      {connected.length === 0 ? (
        <div className="card-bubble p-12 text-center">
          <p className="text-slate-500 mb-4">Connect apps to personalize your answers.</p>
          <button type="button" onClick={() => setShowAddModal(true)} className="btn-ghost">
            Add connection
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {connected.map((c) => {
            const p = PROVIDERS.find((x) => x.id === c.provider);
            if (!p) return null;
            return (
              <div
                key={c.provider}
                className="card-bubble card-bubble-hover p-5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <AppLogo providerId={c.provider} />
                  <span className="font-medium text-slate-800 truncate">{p.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => removeConnection(c.provider)}
                  disabled={loading === c.provider}
                  className="text-slate-400 hover:text-rose-500 p-1.5 rounded-lg hover:bg-rose-50 transition flex-shrink-0"
                  title="Remove"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {showAddModal && (
        <>
          <div
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-30"
            onClick={() => setShowAddModal(false)}
          />
          <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-40 w-full max-w-sm mx-4">
            <div className="card-bubble p-6 shadow-xl">
              <h3 className="font-semibold text-slate-800 mb-4">Add connection</h3>
              <ul className="space-y-2">
                {PROVIDERS.map((p) => {
                  const added = connectedIds.has(p.id);
                  return (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={() => !added && addConnection(p.id)}
                        disabled={added || loading === p.id}
                        className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/60 transition text-left disabled:opacity-60 disabled:cursor-default"
                      >
                        <AppLogo providerId={p.id} />
                        <span className="font-medium text-slate-800">{p.name}</span>
                        {added && <span className="ml-auto text-xs text-slate-500">Added</span>}
                        {loading === p.id && <span className="ml-auto text-xs text-slate-500">…</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="mt-4 w-full btn-ghost py-2"
              >
                Close
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
