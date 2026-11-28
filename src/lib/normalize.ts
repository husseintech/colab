const AR = "٠١٢٣٤٥٦٧٨٩";
const FA = "۰۱۲۳۴۵۶۷۸۹";
const INVISIBLE = /[​-‏‪-‮⁦-⁩﻿]/g;

/** يحوّل الأرقام العربية/الفارسية إلى لاتينية ويزيل المحارف الخفية */
export function latinDigits(s: string): string {
  return s
    .replace(INVISIBLE, "")
    .replace(/[٠-٩]/g, (d) => String(AR.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(FA.indexOf(d)));
}

const arabicDigits = (s: string) => s.replace(/[0-9]/g, (d) => AR[Number(d)]);

/** اسم مستخدم موحّد: بلا محارف خفية، أرقام لاتينية، أحرف صغيرة */
export const normUsername = (s: string) => latinDigits(s).trim().toLowerCase();

/** كلمات المرور المحتملة لما كتبه المستخدم (تسامح مع لوحة المفاتيح العربية) */
export function passwordCandidates(raw: string): string[] {
  const base = raw.replace(INVISIBLE, "");
  const set = new Set([raw, base, base.trim(), latinDigits(base).trim(), arabicDigits(latinDigits(base)).trim()]);
  return [...set].filter(Boolean);
}
