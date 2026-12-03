"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Copy, Download, Search, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const db = createClient();
const SITE = "https://www.tcoefs-unijos.org";

type Subscriber = {
  id: string;
  email: string;
  name: string | null;
  source: string | null;
  unsubscribe_token: string;
  unsubscribed_at: string | null;
  created_at: string;
};

const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const csvCell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

export function SubscribersPanel() {
  const [rows, setRows] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);
  const [q, setQ] = useState("");
  const [showGone, setShowGone] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await db.from("subscribers").select("*").order("created_at", { ascending: false });
    if (error) setMissing(error.code === "42P01" || error.code === "PGRST205");
    setRows((data ?? []) as Subscriber[]);
    setLoading(false);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const active = useMemo(() => rows.filter((r) => !r.unsubscribed_at), [rows]);
  const shown = useMemo(() => {
    const t = q.toLowerCase();
    return (showGone ? rows : active).filter((r) => !t || `${r.email} ${r.name ?? ""} ${r.source ?? ""}`.toLowerCase().includes(t));
  }, [rows, active, q, showGone]);
  const thisMonth = active.filter((r) => Date.now() - Date.parse(r.created_at) < 30 * 86400000).length;

  const flash = (m: string) => {
    setMsg(m);
    setTimeout(() => setMsg(null), 5000);
  };

  const copyEmails = async () => {
    const list = active.map((r) => r.email).join(", ");
    try {
      await navigator.clipboard.writeText(list);
      flash(`${active.length} addresses copied. Paste them into the BCC field of your email, never into To or Cc.`);
    } catch {
      window.prompt("Copy these addresses", list);
    }
  };

  const exportCsv = () => {
    const lines = [
      ["email", "name", "source", "subscribed", "unsubscribe_link"].join(","),
      ...active.map((r) => [r.email, r.name ?? "", r.source ?? "", r.created_at.slice(0, 10), `${SITE}/unsubscribe?token=${r.unsubscribe_token}`].map(csvCell).join(",")),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `tcoefs-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  if (loading) return <p className="text-gray-600">Loading…</p>;
  if (missing)
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        <h3 className="mb-2 font-semibold">One-time setup needed</h3>
        In Supabase open the <strong>SQL Editor</strong>, paste <code>supabase/subscribers.sql</code> from the project and click <strong>Run</strong>, then reload this
        page. Until then the sign-up forms on the website show &quot;Sign-up is not available yet&quot;.
      </div>
    );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#2f3e2f]">Newsletter subscribers</h2>
        <p className="mt-1 max-w-2xl text-sm text-gray-600">
          People who signed up on the website (footer and Events page) for news and event announcements.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[["Subscribed", active.length], ["New in the last 30 days", thisMonth], ["Unsubscribed", rows.length - active.length]].map(([l, n]) => (
          <div key={l as string} className="rounded-lg border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-600">{l}</p>
            <p className="mt-1 text-3xl font-bold text-[#2f3e2f]">{n}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <button onClick={copyEmails} disabled={!active.length} className="inline-flex items-center gap-2 rounded-lg bg-[#316840] px-4 py-2 text-white disabled:opacity-50"><Copy className="h-4 w-4" /> Copy all emails (for BCC)</button>
        <button onClick={exportCsv} disabled={!active.length} className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 disabled:opacity-50"><Download className="h-4 w-4" /> Download CSV</button>
      </div>
      <p className="text-xs text-gray-500">
        The CSV can be imported into a mailing service such as Mailchimp or Brevo. It includes each person&apos;s unsubscribe link; please include it in every email.
      </p>
      {msg && <div role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{msg}</div>}

      <div className="flex flex-wrap items-center gap-4">
        <label className="relative block min-w-[16rem] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3" />
        </label>
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" className="accent-[#316840]" checked={showGone} onChange={(e) => setShowGone(e.target.checked)} /> Show unsubscribed
        </label>
      </div>

      {shown.length === 0 ? (
        <p className="rounded-lg border border-dashed border-gray-300 bg-white p-6 text-sm text-gray-500">No subscribers yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr><th className="px-4 py-3 font-medium">Email</th><th className="px-4 py-3 font-medium">Signed up from</th><th className="px-4 py-3 font-medium">Date</th><th className="px-4 py-3" /></tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {shown.map((r) => (
                <tr key={r.id} className={r.unsubscribed_at ? "text-gray-400" : ""}>
                  <td className="px-4 py-3">{r.email}{r.unsubscribed_at && <span className="ml-2 rounded bg-gray-100 px-2 py-0.5 text-xs">Unsubscribed</span>}</td>
                  <td className="px-4 py-3 capitalize">{r.source ?? "—"}</td>
                  <td className="px-4 py-3">{fmt(r.created_at)}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      aria-label={`Remove ${r.email}`}
                      onClick={async () => {
                        if (!window.confirm(`Remove ${r.email} from the list permanently?`)) return;
                        await db.from("subscribers").delete().eq("id", r.id);
                        load();
                      }}
                      className="rounded-lg border border-red-200 px-2 py-1.5 text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
