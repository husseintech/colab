import type { Metadata } from "next";
import AdminsManager from "@/components/admin/AdminsManager";

export const metadata: Metadata = { title: "حسابات الإدارة" };

export default function AdminsPage() {
  return <AdminsManager />;
}
