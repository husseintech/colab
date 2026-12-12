import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { sql } from "drizzle-orm";
import { getAdmin, getStudent } from "@/lib/auth";
import { ensurePuzzleTables, rows } from "@/lib/puzzle-server";
import CertificateView from "@/components/certificate/CertificateView";
import type { CertData } from "@/components/certificate/Certificate";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "شهادتي", robots: { index: false } };

export default async function MyCertificate({ params }: { params: Promise<{ serial: string }> }) {
  const { serial } = await params;
  const [student, admin] = await Promise.all([getStudent(), getAdmin()]);
  if (!student && !admin) redirect(`/games/login?next=/games/certificate/${encodeURIComponent(serial)}`);
  await ensurePuzzleTables();
  const [c] = await rows<CertData & { student_id: number }>(sql`
    select c.serial, c.recipient_name as "recipientName", c.recipient_role as "recipientRole", c.title, c.reason, c.template,
      to_char(c.issued_at, 'YYYY-MM-DD') as "issuedAt", sc.student_id
    from certificates c join student_certificates sc on sc.certificate_id = c.id where c.serial = ${serial}`);
  // لا يرى الشهادة إلا صاحبها أو الإدارة
  if (!c || (!admin && c.student_id !== student?.id)) notFound();
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <CertificateView data={c} />
    </div>
  );
}
