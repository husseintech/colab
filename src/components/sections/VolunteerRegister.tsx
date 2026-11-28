"use client";

import SimpleForm from "./SimpleForm";
import { GRADES } from "@/lib/site";

export default function VolunteerRegister() {
  return (
    <SimpleForm
      title="انضم إلى فريق المنصور التطوعي"
      icon="🫒"
      intro="قطف الزيتون، خدمة المجتمع المحلي في يطا، حملات النظافة والتشجير... مكانك محفوظ في الفريق."
      endpoint="/api/volunteers"
      submitLabel="طلب الانضمام"
      successText="أهلاً بك! تم تسجيل طلب انضمامك للفريق التطوعي."
      fields={[
        { name: "fullName", label: "الاسم الرباعي", required: true },
        { name: "grade", label: "الصف", type: "select", options: GRADES, required: true },
        { name: "skills", label: "مجال التطوع / المهارات", placeholder: "مثال: الزراعة، الرسم، التصوير، التنظيم" },
        { name: "phone", label: "هاتف ولي الأمر", type: "tel" },
      ]}
    />
  );
}
