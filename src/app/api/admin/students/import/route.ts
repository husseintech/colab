import ExcelJS from "exceljs";
import { ok, fail, requireAdmin } from "@/lib/api";
import { insertStudents, normalizeGrade, type StudentInput } from "@/lib/students";

export const dynamic = "force-dynamic";

function cellText(v: ExcelJS.CellValue): string {
  if (v == null) return "";
  if (typeof v === "object") {
    if ("richText" in v) return v.richText.map((t) => t.text).join("").trim();
    if ("text" in v) return String(v.text).trim();
    if ("result" in v) return String(v.result ?? "").trim();
    return "";
  }
  return String(v).trim();
}

/** استيراد الطلبة من ملف Excel (multipart: file) */
export async function POST(req: Request) {
  const { res: unauthorized } = await requireAdmin();
  if (unauthorized) return unauthorized;
  let file: File | null = null;
  try {
    const fd = await req.formData();
    const f = fd.get("file");
    if (f instanceof File) file = f;
  } catch {
    return fail("تعذر قراءة الملف");
  }
  if (!file || !file.size) return fail("اختر ملف Excel أولاً");
  if (file.size > 3 * 1024 * 1024) return fail("حجم الملف كبير (الحد 3 ميغابايت)");

  const wb = new ExcelJS.Workbook();
  try {
    await wb.xlsx.load(await file.arrayBuffer());
  } catch {
    return fail("الملف ليس بصيغة xlsx صحيحة. استخدم النموذج من الموقع.");
  }
  const ws = wb.worksheets[0];
  if (!ws) return fail("الملف فارغ");

  const rows: StudentInput[] = [];
  const errors: string[] = [];
  const seen = new Set<string>();
  ws.eachRow((row, n) => {
    if (n === 1) return; // العناوين
    const username = cellText(row.getCell(1).value);
    const fullName = cellText(row.getCell(2).value);
    const gradeRaw = cellText(row.getCell(3).value);
    let password = cellText(row.getCell(4).value);
    if (!username && !fullName) return; // سطر فارغ
    if (fullName.includes("(مثال")) return; // سطر المثال
    if (!username || !fullName) return void errors.push(`السطر ${n}: الرقم المدرسي واسم الطالب مطلوبان`);
    if (seen.has(username.toLowerCase())) return void errors.push(`السطر ${n}: الرقم المدرسي ${username} مكرر داخل الملف`);
    seen.add(username.toLowerCase());
    const grade = normalizeGrade(gradeRaw);
    if (gradeRaw && !grade) errors.push(`السطر ${n}: الصف «${gradeRaw}» غير معروف (تُرك فارغاً)`);
    if (!password) password = username;
    if (password.length < 4) return void errors.push(`السطر ${n}: كلمة مرور ${fullName} أقل من 4 أحرف`);
    rows.push({ username: username.slice(0, 50), fullName: fullName.slice(0, 120), grade, password: password.slice(0, 100) });
  });

  if (rows.length > 1000) return fail("الحد الأقصى 1000 طالب في كل رفعة");
  if (!rows.length) return fail(errors[0] ?? "لا توجد بيانات طلبة في الملف");
  const result = await insertStudents(rows);
  return ok({ ...result, errors: errors.slice(0, 30), totalErrors: errors.length }, 201);
}
