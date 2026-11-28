import type { Metadata } from "next";
import StudentsManager from "@/components/admin/StudentsManager";

export const metadata: Metadata = { title: "حسابات الطلبة" };

export default function StudentsPage() {
  return <StudentsManager />;
}
