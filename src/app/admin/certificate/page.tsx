import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getAdmin } from "@/lib/auth";
import CertificateEditor from "@/components/admin/CertificateEditor";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "شهادة تقدير", robots: { index: false } };

type SP = { name?: string; grade?: string; game?: string; rank?: string; points?: string };

/** شهادة تقدير قابلة للتعديل والطباعة، تُنشأ مباشرة من لوحة المتصدرين */
export default async function CertificatePage({ searchParams }: { searchParams: Promise<SP> }) {
  if (!(await getAdmin())) redirect("/admin/login");
  const sp = await searchParams;
  return (
    <CertificateEditor
      initial={{
        name: sp.name ?? "",
        grade: sp.grade ?? "",
        game: sp.game ?? "",
        rank: Number(sp.rank) || 1,
        points: sp.points ?? "",
      }}
    />
  );
}
