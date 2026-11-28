"use client";

import SimpleForm from "./SimpleForm";
import { GRADES } from "@/lib/site";

const SUBJECTS = ["اللغة العربية", "الرياضيات", "اللغة الإنجليزية", "العلوم", "التربية الإسلامية", "الاجتماعيات", "التكنولوجيا", "أخرى"];

export default function PeerRegister() {
  return (
    <SimpleForm
      title="سجّل كقرين معطاء"
      icon="🎓"
      intro="هل أنت متميز في مادة ما؟ ساعد زملاءك وكن جزءاً من «أقران العطاء». ستراجع الإدارة طلبك وتنظّم الجلسات."
      endpoint="/api/peers"
      submitLabel="إرسال طلب التسجيل"
      successText="تم استلام طلبك! ستتواصل معك الإدارة قريباً."
      fields={[
        { name: "fullName", label: "الاسم الرباعي", required: true },
        { name: "grade", label: "الصف", type: "select", options: GRADES, required: true },
        { name: "subject", label: "المادة التي تتميز بها", type: "select", options: SUBJECTS, required: true },
        { name: "availability", label: "أوقات التفرغ", placeholder: "مثال: الاستراحة الثانية / الحصة السابعة" },
        { name: "phone", label: "هاتف ولي الأمر", type: "tel" },
      ]}
    />
  );
}
