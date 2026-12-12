import { getAdmin } from "@/lib/auth";
import { ok } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getAdmin();
  return ok({ admin: admin ? { name: admin.name } : null });
}
