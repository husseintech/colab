import "server-only";
import type { PgTable } from "drizzle-orm/pg-core";
import { schema } from "@/db";
import { RESOURCES, type Resource } from "./resources";
import { SECTION_MAP, isSectionKey } from "./site";
import { str, int, dateOrNull, strArray } from "./api";

export const RESOURCE_TABLES: Record<string, PgTable> = {
  activities: schema.activities,
  plan: schema.planItems,
  "survey-options": schema.surveyOptions,
  "peer-tutors": schema.peerTutors,
  "peer-sessions": schema.peerSessions,
  volunteers: schema.volunteers,
  shura: schema.shuraSubmissions,
  honor: schema.honorRoll,
  certificates: schema.certificates,
};

export function getResource(key: string): { res: Resource; table: PgTable } | null {
  const res = RESOURCES[key];
  const table = RESOURCE_TABLES[key];
  if (!res || !table) return null;
  return { res, table };
}

/** يحوّل جسم الطلب إلى قيم آمنة وفق تعريف الحقول (يتجاهل أي حقل غير معرّف) */
export function sanitize(res: Resource, body: Record<string, unknown>, partial: boolean) {
  const out: Record<string, unknown> = {};
  const errors: string[] = [];
  for (const f of res.fields) {
    if (f.readOnly) continue;
    if (!(f.name in body)) {
      if (!partial && f.required) errors.push(`الحقل «${f.label}» مطلوب`);
      continue;
    }
    const v = body[f.name];
    switch (f.type) {
      case "number":
        out[f.name] = f.name === "tutorId" ? (v === "" || v == null ? null : int(v)) : int(v);
        break;
      case "date":
        out[f.name] = dateOrNull(v);
        break;
      case "boolean":
        out[f.name] = v === true || v === "true" || v === "on" || v === 1;
        break;
      case "lines":
        out[f.name] = strArray(v);
        break;
      case "select":
        if (f.name === "tutorId") {
          out[f.name] = v === "" || v == null ? null : int(v);
        } else {
          const s = str(v, 200);
          if (f.options && f.options.length && s && !f.options.some((o) => o.value === s)) {
            errors.push(`قيمة غير صالحة للحقل «${f.label}»`);
          } else out[f.name] = s;
        }
        break;
      default:
        out[f.name] = str(v, f.type === "textarea" ? 10000 : 500);
    }
    if (f.required && (out[f.name] === "" || out[f.name] == null)) errors.push(`الحقل «${f.label}» مطلوب`);
  }
  // المجال يُقترح تلقائياً حسب القسم، لكن اختيار المستخدم يُحترم.
  // لا نضبطه من القسم إلا إذا لم يُرسَل مجال أصلاً.
  if (
    res.key === "activities" &&
    typeof out.section === "string" &&
    isSectionKey(out.section) &&
    (out.domain === undefined || out.domain === "" || out.domain == null)
  ) {
    out.domain = SECTION_MAP[out.section].domain;
  }
  return { values: out, errors };
}
