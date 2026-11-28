import ExcelJS from "exceljs";
import { requireAdmin } from "@/lib/api";
import { GRADES } from "@/lib/site";

export const dynamic = "force-dynamic";

/** نموذج Excel جاهز لتعبئة بيانات الطلبة */
export async function GET() {
  const { res: unauthorized } = await requireAdmin();
  if (unauthorized) return unauthorized;

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("الطلبة", { views: [{ rightToLeft: true, state: "frozen", ySplit: 1 }] });
  ws.columns = [
    { header: "الرقم المدرسي", key: "u", width: 20 },
    { header: "اسم الطالب", key: "n", width: 36 },
    { header: "الصف", key: "g", width: 16 },
    { header: "كلمة المرور", key: "p", width: 18 },
  ];
  const head = ws.getRow(1);
  head.height = 26;
  head.eachCell((c) => {
    c.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 12 };
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF23369F" } };
    c.alignment = { horizontal: "center", vertical: "middle" };
  });
  ws.addRow({ u: "20261", n: "أحمد محمد العمور (مثال — احذف هذا السطر)", g: "الرابع", p: "1234" });
  ws.getRow(2).font = { italic: true, color: { argb: "FF94A3B8" } };

  // قائمة منسدلة للصف + تنسيق نصي للرقم المدرسي
  for (let r = 2; r <= 1000; r++) {
    ws.getCell(`C${r}`).dataValidation = { type: "list", allowBlank: true, formulae: [`"${GRADES.join(",")}"`] };
    ws.getCell(`A${r}`).numFmt = "@";
    ws.getCell(`D${r}`).numFmt = "@";
  }

  const help = wb.addWorksheet("تعليمات", { views: [{ rightToLeft: true }] });
  help.columns = [{ width: 90 }];
  [
    "تعليمات تعبئة النموذج",
    "1) املأ ورقة «الطلبة» بدءاً من السطر الثاني، سطر لكل طالب، واحذف سطر المثال.",
    "2) الرقم المدرسي واسم الطالب إلزاميان. الرقم المدرسي فريد لكل طالب (يُتجاهل المكرر).",
    "3) الصف: اختر من القائمة (الأول … العاشر). يُستخدم لتقسيم الطلبة إلى مجموعات.",
    "4) كلمة المرور اختيارية (4 أحرف على الأقل)؛ إن تُركت فارغة تُستخدم كلمة المرور = الرقم المدرسي.",
    "5) لا تغيّر أسماء الأعمدة ولا ترتيبها. الحد الأقصى 1000 طالب في كل رفعة.",
    "6) احفظ الملف بصيغة xlsx ثم ارفعه من صفحة «حسابات الطلبة».",
  ].forEach((t, i) => {
    const row = help.addRow([t]);
    if (i === 0) row.font = { bold: true, size: 14 };
    row.alignment = { wrapText: true, vertical: "middle", horizontal: "right" };
  });

  const buf = await wb.xlsx.writeBuffer();
  return new Response(buf as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": "attachment; filename=students-template.xlsx",
      "Cache-Control": "no-store",
    },
  });
}
