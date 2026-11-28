import type { Metadata } from "next";
import RoomsManager from "@/components/admin/RoomsManager";

export const metadata: Metadata = { title: "غرف التحدي الجماعي" };

export default function RoomsPage() {
  return <RoomsManager />;
}
