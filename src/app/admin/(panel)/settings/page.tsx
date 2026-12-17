import type { Metadata } from "next";
import { getSettings } from "@/lib/queries";
import { googleConfigured, isConnected } from "@/lib/google-drive";
import SettingsForm from "@/components/admin/SettingsForm";
import GoogleDriveCard from "@/components/admin/GoogleDriveCard";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "الإعدادات" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ google?: string }> }) {
  const { google } = await searchParams;
  return (
    <>
      <GoogleDriveCard configured={googleConfigured()} connected={await isConnected()} flash={google} />
      <SettingsForm initial={await getSettings()} />
    </>
  );
}
