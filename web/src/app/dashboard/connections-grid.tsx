"use client";

import { useState, useRef, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { PROVIDERS, type ProviderId } from "./providers";

type ConnectionRow = {
  provider: string;
  status: string;
  connected_at: string | null;
};

function AppLogo({ providerId, size = "md" }: { providerId: string; size?: "sm" | "md" }) {
  const [imgFailed, setImgFailed] = useState(false);
  const p = PROVIDERS.find((x) => x.id === providerId);
  if (!p) return null;
  const dim = size === "sm" ? "w-8 h-8" : "w-10 h-10";
  if (imgFailed) {
    return (
      <div
        className={`${dim} rounded-xl flex items-center justify-center text-white font-semibold flex-shrink-0 ${size === "sm" ? "text-sm" : "text-lg"}`}
        style={{ background: p.color }}
      >
        {p.letter.length > 1 ? <span className="text-[10px]">{p.letter}</span> : p.letter}
      </div>
    );
  }
  return (
    <div className={`${dim} rounded-xl flex-shrink-0 flex items-center justify-center overflow-hidden bg-slate-100`}>
      <img
        src={p.logoUrl}
        alt=""
        className="w-full h-full object-contain"
        onError={() => setImgFailed(true)}
      />
    </div>
  );
}

export function ConnectionsGrid({
  initialConnections,
}: {
  initialConnections: ConnectionRow[];
}) {
  const [connections, setConnections] = useState(initialConnections);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const supabase = createClient();

  const connected = connections.filter((c) => c.status === "connected");
  const connectedIds = new Set(connected.map((c) => c.provider));

  useEffect(() => {
    if (!dropdownOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownOpen]);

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
    setDropdownOpen(false);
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
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen((o) => !o)}
            className="btn-primary py-2 px-4 text-sm flex items-center gap-2"
          >
            Add connection
            <svg className={`w-4 h-4 transition-transform ${dropdownOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {dropdownOpen && (
            <div className="absolute right-0 top-full mt-1.5 min-w-[220px] rounded-xl border border-slate-200 bg-white shadow-lg py-1 z-20">
              {PROVIDERS.map((p) => {
                const added = connectedIds.has(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => !added && addConnection(p.id)}
                    disabled={added || loading === p.id}
                    className="w-full flex items-center gap-2.5 py-2 px-3 rounded-lg hover:bg-slate-50 transition text-left disabled:opacity-60 disabled:cursor-default"
                  >
                    <AppLogo providerId={p.id} size="sm" />
                    <span className="font-medium text-slate-800 text-sm">{p.name}</span>
                    {added && <span className="ml-auto text-xs text-slate-500">Added</span>}
                    {loading === p.id && <span className="ml-auto text-xs text-slate-500">…</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {connected.length === 0 ? (
        <div className="card-bubble p-12 text-center">
          <p className="text-slate-500">Connect apps to personalize your answers.</p>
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

    </div>
  );
}
