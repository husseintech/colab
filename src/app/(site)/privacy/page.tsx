import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "سياسة الخصوصية",
  description: `سياسة الخصوصية لمنصة «${SITE.name}» — ${SITE.school}`,
};

const EMAIL = "h2a12009@gmail.com";

const SECTIONS: { title: string; items: string[] }[] = [
  {
    title: "ما البيانات التي نحفظها؟",
    items: [
      "حسابات الطلبة: الاسم والرقم المدرسي والصف، وكلمة المرور بصيغة مشفّرة لا تُقرأ.",
      "نتائج الألعاب التعليمية وغرف التحدي والأوسمة.",
      "ما يُكتب في نماذج الموقع: الاستفتاء، ومنبر الشورى، وطلبات «أقران العطاء» والفريق التطوعي، وقد تشمل رقم هاتف.",
      "الشهادات ولوحة الشرف، وصور الأنشطة المدرسية وفيديوهاتها وتقاريرها.",
    ],
  },
  {
    title: "لماذا نستخدمها؟",
    items: [
      "لتشغيل الألعاب والحسابات، وتنظيم أنشطة المبادرة وتوثيقها، وإصدار الشهادات والتقارير المدرسية.",
      "لا نبيع البيانات، ولا نستخدمها في الإعلانات.",
    ],
  },
  {
    title: "ما الذي يظهر للعموم؟",
    items: ["صور الأنشطة وفيديوهاتها وتقاريرها المنشورة، وأسماء المكرّمين في لوحة الشرف، ونتائج المتصدرين، والتحقق من الشهادات."],
  },
  {
    title: "الربط بحساب Google",
    items: [
      "يستخدم الربط مسؤول المنصة وحده، لرفع صور الأنشطة وملفاتها إلى Google Drive الخاص به. لا يُطلب من الطلبة أو الزوار ربط حساباتهم.",
      "لا تصل المنصة إلا إلى الملفات التي تنشئها هي، ولا تقرأ بقية ملفات الحساب.",
      "يُحفظ رمز الربط في قاعدة بيانات المنصة، ويمكن إلغاؤه في أي وقت من إعدادات حساب Google.",
    ],
  },
  {
    title: "أين تُحفظ البيانات؟",
    items: [
      "الموقع مستضاف على Vercel، وقاعدة بياناته على Neon، والصور والملفات على Google Drive، والفيديوهات على YouTube.",
      "نستخدم ملفات تعريف ارتباط (كوكيز) لتسجيل الدخول.",
    ],
  },
  {
    title: "طلب التعديل أو الحذف",
    items: ["يمكن لولي الأمر أو الطالب أو المعلم طلب الاطلاع على بياناته أو تصحيحها أو حذف صورة أو حساب، بمراجعة إدارة المدرسة أو بمراسلتنا على البريد أدناه."],
  },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-display text-3xl font-black text-royal-900 md:text-4xl">سياسة الخصوصية</h1>
      <p className="mt-3 leading-8 text-slate-600">
        منصة «{SITE.name}» منصة تعليمية تديرها {SITE.school} — {SITE.directorate}. توضح هذه الصفحة ما نحفظه من بيانات وكيف نستخدمه.
      </p>
      <div className="mt-8 space-y-5">
        {SECTIONS.map((s) => (
          <section key={s.title} className="card p-6">
            <h2 className="mb-2 font-display text-xl font-extrabold text-royal-900">{s.title}</h2>
            <ul className="list-inside list-disc space-y-1.5 leading-8 text-slate-700">
              {s.items.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="mt-8 text-slate-600">
        للتواصل: <a href={`mailto:${EMAIL}`} dir="ltr" className="font-bold text-royal-700 hover:underline">{EMAIL}</a>
      </p>
      <p className="mt-2 text-sm text-slate-500">آخر تحديث: 27 كانون الأول 2026</p>
    </div>
  );
}
