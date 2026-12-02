"use client";

import MediaUploader from "./MediaUploader";
import MediaList from "./MediaList";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { RESOURCES, type Field } from "@/lib/resources";
import { REQUEST_STATUS, PLAN_STATUS, SHURA_STATUS, SECTION_MAP, isSectionKey } from "@/lib/site";
import { cn, formatDate } from "@/lib/utils";

type Row = Record<string, unknown> & { id: number };
type Opts = Record<string, { value: string; label: string }[]>;

const STATUS_STYLES: Record<string, Record<string, { label: string; cls: string }>> = {
  "peer-tutors": REQUEST_STATUS,
  volunteers: REQUEST_STATUS,
  plan: PLAN_STATUS,
  shura: SHURA_STATUS,
};

function fieldOptions(f: Field, dyn: Opts) {
  return dyn[f.name] ?? f.options ?? [];
}

function display(f: Field, v: unknown, dyn: Opts, resourceKey: string) {
  if (v === null || v === undefined || v === "") return <span className="text-slate-300">—</span>;
  if (f.type === "boolean") return v ? <span className="chip bg-emerald-100 text-emerald-700">نعم</span> : <span className="chip bg-slate-100 text-slate-500">لا</span>;
  if (f.type === "date") return formatDate(String(v));
  if (f.type === "lines") return `${(v as string[]).length} ملف`;
  if (f.name === "status" && STATUS_STYLES[resourceKey]?.[String(v)]) {
    const s = STATUS_STYLES[resourceKey][String(v)];
    return <span className={cn("chip", s.cls)}>{s.label}</span>;
  }
  if (f.type === "select") {
    const o = fieldOptions(f, dyn).find((x) => x.value === String(v));
    return o?.label ?? String(v);
  }
  const s = String(v);
  return s.length > 80 ? s.slice(0, 80) + "…" : s;
}

export default function ResourceManager({ resourceKey, dynamicOptions = {}, openNew = false }: { resourceKey: string; dynamicOptions?: Opts; openNew?: boolean }) {
  const res = RESOURCES[resourceKey];
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Row | "new" | null>(openNew && res.allowCreate ? "new" : null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const r = await fetch(`/api/admin/${resourceKey}`, { cache: "no-store" });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setRows(j);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [resourceKey]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const listFields = res.fields.filter((f) => f.list);
  const filtered = useMemo(() => {
    const t = q.trim();
    if (!t) return rows;
    return rows.filter((r) => res.fields.some((f) => String(r[f.name] ?? "").includes(t)));
  }, [rows, q, res.fields]);

  async function remove(id: number) {
    if (!confirm("هل أنت متأكد من الحذف؟ لا يمكن التراجع عن هذه العملية.")) return;
    const r = await fetch(`/api/admin/${resourceKey}/${id}`, { method: "DELETE" });
    if (r.ok) setRows((rs) => rs.filter((x) => x.id !== id));
    else alert((await r.json()).error);
  }

  async function quickStatus(id: number, status: string) {
    const r = await fetch(`/api/admin/${resourceKey}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const j = await r.json();
    if (r.ok) setRows((rs) => rs.map((x) => (x.id === id ? j : x)));
    else alert(j.error);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-black text-royal-900">{res.icon} {res.title}</h1>
          {res.description && <p className="mt-1 text-slate-500">{res.description}</p>}
        </div>
        <div className="flex gap-2">
          <input className="input w-60" placeholder="بحث..." value={q} onChange={(e) => setQ(e.target.value)} />
          {res.allowCreate && <button className="btn-primary shrink-0" onClick={() => setEditing("new")}>+ إضافة {res.singular}</button>}
        </div>
      </div>

      {error && <div className="rounded-xl bg-rose-50 p-4 text-rose-700">{error}</div>}

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[700px] text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 text-right">#</th>
              {listFields.map((f) => (
                <th key={f.name} className="px-4 py-3 text-right">{f.label}</th>
              ))}
              <th className="px-4 py-3 text-right">إجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={listFields.length + 2} className="p-10 text-center text-slate-400">جارٍ التحميل...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={listFields.length + 2} className="p-10 text-center text-slate-400">لا توجد سجلات.</td></tr>
            ) : (
              filtered.map((r) => (
                <tr key={r.id} className="align-top hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-400">{r.id}</td>
                  {listFields.map((f) => (
                    <td key={f.name} className={cn("px-4 py-3", f.name === "content" && "max-w-md whitespace-pre-line")}>
                      {display(f, r[f.name], dynamicOptions, resourceKey)}
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {(resourceKey === "peer-tutors" || resourceKey === "volunteers") && r.status !== "approved" && (
                        <button className="rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700 hover:bg-emerald-200" onClick={() => quickStatus(r.id, "approved")}>✔ قبول</button>
                      )}
                      {(resourceKey === "peer-tutors" || resourceKey === "volunteers") && r.status === "pending" && (
                        <button className="rounded-lg bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-700 hover:bg-rose-200" onClick={() => quickStatus(r.id, "rejected")}>✖ رفض</button>
                      )}
                      <button className="rounded-lg bg-royal-50 px-2.5 py-1 text-xs font-bold text-royal-700 hover:bg-royal-100" onClick={() => setEditing(r)}>
                        {resourceKey === "shura" ? "💬 رد" : "✎ تعديل"}
                      </button>
                      {resourceKey === "activities" && (
                        <>
                          <Link href={`/activities/${r.id}`} target="_blank" className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">👁 عرض</Link>
                          <Link href={`/admin/qr?activity=${r.id}`} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">🔳 QR</Link>
                        </>
                      )}
                      {resourceKey === "certificates" && (
                        <Link href={`/admin/certificates?id=${r.id}`} className="rounded-lg bg-gold-100 px-2.5 py-1 text-xs font-bold text-gold-800">🖨 طباعة</Link>
                      )}
                      <button className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-600 hover:bg-rose-100" onClick={() => remove(r.id)}>🗑</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-400">عدد السجلات: {filtered.length}</p>

      {editing && (
        <EditDialog
          resourceKey={resourceKey}
          row={editing === "new" ? null : editing}
          dynamicOptions={dynamicOptions}
          onClose={() => setEditing(null)}
          onSaved={(row, isNew) => {
            setRows((rs) => (isNew ? [row, ...rs] : rs.map((x) => (x.id === row.id ? row : x))));
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

function initialValue(f: Field, row: Row | null): string | boolean {
  const v = row?.[f.name];
  if (f.type === "boolean") return row ? Boolean(v) : f.name === "published" || f.name === "active";
  if (f.type === "lines") return Array.isArray(v) ? v.join("\n") : "";
  if (v === null || v === undefined) {
    if (f.type === "select" && f.options?.length && f.name !== "tutorId" && f.name !== "section") return f.options[0].value;
    if (f.name === "section" && f.options?.length) return row ? "" : f.options[0].value;
    return "";
  }
  return String(v);
}

function EditDialog({
  resourceKey,
  row,
  dynamicOptions,
  onClose,
  onSaved,
}: {
  resourceKey: string;
  row: Row | null;
  dynamicOptions: Opts;
  onClose: () => void;
  onSaved: (row: Row, isNew: boolean) => void;
}) {
  const res = RESOURCES[resourceKey];
  const [values, setValues] = useState<Record<string, string | boolean>>(() =>
    Object.fromEntries(res.fields.map((f) => [f.name, initialValue(f, row)])),
  );
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const body: Record<string, unknown> = {};
      for (const f of res.fields) {
        if (f.readOnly) continue;
        const v = values[f.name];
        body[f.name] = f.type === "number" && v !== "" ? Number(v) : v;
      }
      const r = await fetch(row ? `/api/admin/${resourceKey}/${row.id}` : `/api/admin/${resourceKey}`, {
        method: row ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      onSaved(j, !row);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 md:p-10" onMouseDown={onClose}>
      <form onSubmit={save} onMouseDown={(e) => e.stopPropagation()} className="card w-full max-w-3xl">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <h2 className="font-display text-xl font-extrabold text-royal-900">{row ? `تعديل ${res.singular}` : `إضافة ${res.singular}`}</h2>
          <button type="button" onClick={onClose} className="text-2xl text-slate-400 hover:text-slate-700">×</button>
        </div>
        <div className="grid gap-4 p-5 md:grid-cols-2">
          {res.fields.map((f) => {
            const v = values[f.name];
            const set = (nv: string | boolean) =>
              setValues((s) => {
                const next = { ...s, [f.name]: nv };
                // عند تغيير القسم في الأنشطة نقترح مجاله تلقائياً (ويبقى قابلاً للتغيير يدوياً)
                if (resourceKey === "activities" && f.name === "section" && typeof nv === "string" && isSectionKey(nv)) {
                  next.domain = SECTION_MAP[nv].domain;
                }
                return next;
              });
            return (
              <div key={f.name} className={cn((f.wide || f.type === "textarea" || f.type === "lines") && "md:col-span-2")}>
                {f.type !== "boolean" && (
                  <label className="label">
                    {f.label} {f.required && <span className="text-rose-600">*</span>}
                  </label>
                )}
                {f.readOnly ? (
                  <div className="whitespace-pre-line rounded-xl bg-slate-50 p-3 text-sm leading-7">
                    {f.type === "select" ? fieldOptions(f, dynamicOptions).find((o) => o.value === v)?.label ?? String(v || "—") : String(v || "—")}
                  </div>
                ) : f.type === "textarea" || f.type === "lines" ? (
                  <>
                  {f.media && (
                    <MediaUploader
                      kind={f.media}
                      onUploaded={(urls) => setValues((s) => ({ ...s, [f.name]: [String(s[f.name] ?? "").trim(), ...urls].filter(Boolean).join("\n") }))}
                    />
                  )}
                  {f.media && <MediaList kind={f.media} value={String(v)} onChange={set} />}
                  <textarea
                    className={cn("input min-h-28", f.type === "lines" && "font-mono text-xs")}
                    dir={f.type === "lines" ? "ltr" : undefined}
                    value={String(v)}
                    onChange={(e) => set(e.target.value)}
                    required={f.required}
                  />
                  </>
                ) : f.type === "select" ? (
                  <select className="input" value={String(v)} onChange={(e) => set(e.target.value)} required={f.required}>
                    {!f.required && !fieldOptions(f, dynamicOptions).some((o) => o.value === "") && <option value="">—</option>}
                    {fieldOptions(f, dynamicOptions).map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                ) : f.type === "boolean" ? (
                  <label className="flex cursor-pointer items-center gap-2 pt-7 font-semibold">
                    <input type="checkbox" className="h-5 w-5 accent-royal-700" checked={Boolean(v)} onChange={(e) => set(e.target.checked)} />
                    {f.label}
                  </label>
                ) : (
                  <input
                    className="input"
                    type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"}
                    value={String(v)}
                    onChange={(e) => set(e.target.value)}
                    required={f.required}
                  />
                )}
                {f.help && <p className="mt-1 text-xs text-slate-400">{f.help}</p>}
              </div>
            );
          })}
        </div>
        {err && <p className="mx-5 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{err}</p>}
        <div className="flex justify-end gap-2 border-t border-slate-100 p-5">
          <button type="button" className="btn-ghost" onClick={onClose}>إلغاء</button>
          <button className="btn-primary" disabled={busy}>{busy ? "جارٍ الحفظ..." : "حفظ"}</button>
        </div>
      </form>
    </div>
  );
}
