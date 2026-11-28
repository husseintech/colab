import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import CertificateGenerator from "@/components/certificate/CertificateGenerator";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "مولد الشهادات" };

export default async function CertificatesPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const id = parseInt((await searchParams).id ?? "", 10);
  const existing = Number.isFinite(id)
    ? ((await getDb().select().from(schema.certificates).where(eq(schema.certificates.id, id)))[0] ?? null)
    : null;
  return <CertificateGenerator existing={existing} />;
}
