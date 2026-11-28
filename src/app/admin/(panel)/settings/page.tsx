import type { Metadata } from "next";
import { getSettings } from "@/lib/queries";
import SettingsForm from "@/components/admin/SettingsForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "الإعدادات" };

export default async function SettingsPage() {
  return <SettingsForm initial={await getSettings()} />;
}
