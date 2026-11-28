import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { RESOURCES } from "@/lib/resources";
import { getApprovedTutors } from "@/lib/queries";
import ResourceManager from "@/components/admin/ResourceManager";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ resource: string }>; searchParams: Promise<{ new?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: RESOURCES[(await params).resource]?.title ?? "إدارة" };
}

export default async function ResourcePage({ params, searchParams }: Props) {
  const { resource } = await params;
  const res = RESOURCES[resource];
  if (!res) notFound();
  const { new: openNew } = await searchParams;

  // تعبئة قائمة الأقران المعتمدين لجلسات أقران العطاء
  let dynamicOptions: Record<string, { value: string; label: string }[]> = {};
  if (resource === "peer-sessions") {
    const tutors = await getApprovedTutors();
    dynamicOptions = {
      tutorId: [{ value: "", label: "— غير محدد —" }, ...tutors.map((t) => ({ value: String(t.id), label: `${t.fullName} (${t.grade} - ${t.subject})` }))],
    };
  }

  return <ResourceManager resourceKey={resource} dynamicOptions={dynamicOptions} openNew={openNew === "1"} />;
}
