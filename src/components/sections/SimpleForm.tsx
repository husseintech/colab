"use client";

import { useState } from "react";

export type SimpleField = {
  name: string;
  label: string;
  type?: "text" | "select" | "textarea" | "tel";
  options?: string[];
  required?: boolean;
  placeholder?: string;
};

/** نموذج تسجيل عام يرسل JSON إلى مسار API */
export default function SimpleForm({
  title,
  icon,
  intro,
  endpoint,
  fields,
  submitLabel,
  successText,
}: {
  title: string;
  icon: string;
  intro?: string;
  endpoint: string;
  fields: SimpleField[];
  submitLabel: string;
  successText: string;
}) {
  const empty = Object.fromEntries(fields.map((f) => [f.name, ""]));
  const [values, setValues] = useState<Record<string, string>>(empty);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const r = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setDone(true);
      setValues(empty);
    } catch (e) {
      setErr((e as Error).message || "تعذّر الإرسال");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card sticky top-24 p-6">
      <h3 className="font-display text-2xl font-extrabold text-royal-900">{icon} {title}</h3>
      {intro && <p className="mt-2 text-sm leading-7 text-slate-600">{intro}</p>}
      {done ? (
        <div className="animate-pop mt-6 rounded-2xl bg-emerald-50 p-6 text-center text-emerald-800">
          <div className="text-5xl">🎉</div>
          <p className="mt-2 font-bold">{successText}</p>
          <button className="btn-ghost mt-4" onClick={() => setDone(false)}>تسجيل طلب آخر</button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-5 space-y-4">
          {fields.map((f) => (
            <div key={f.name}>
              <label className="label">
                {f.label} {f.required && <span className="text-rose-600">*</span>}
              </label>
              {f.type === "select" ? (
                <select className="input" required={f.required} value={values[f.name]} onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}>
                  <option value="">— اختر —</option>
                  {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : f.type === "textarea" ? (
                <textarea className="input min-h-24" placeholder={f.placeholder} required={f.required} value={values[f.name]} onChange={(e) => setValues({ ...values, [f.name]: e.target.value })} />
              ) : (
                <input
                  className="input"
                  type={f.type === "tel" ? "tel" : "text"}
                  placeholder={f.placeholder}
                  required={f.required}
                  value={values[f.name]}
                  onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
                />
              )}
            </div>
          ))}
          {err && <p className="rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{err}</p>}
          <button className="btn-primary w-full" disabled={busy}>{busy ? "جارٍ الإرسال..." : submitLabel}</button>
        </form>
      )}
    </div>
  );
}
