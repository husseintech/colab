import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getAdmin } from "@/lib/auth";
import RoomScreen from "@/components/admin/RoomScreen";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "شاشة عرض وتوثيق الغرفة", robots: { index: false } };

type Props = { params: Promise<{ code: string }>; searchParams: Promise<{ doc?: string }> };

/** شاشة عرض الغرفة للإدارة (للعرض على السبورة الذكية) مع تسجيل الفيديو وتوثيق النشاط */
export default async function RoomScreenPage({ params, searchParams }: Props) {
  if (!(await getAdmin())) redirect("/admin/login");
  const { code } = await params;
  const { doc } = await searchParams;
  return <RoomScreen code={code} docDefault={doc === "1"} />;
}
