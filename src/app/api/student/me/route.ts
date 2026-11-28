import { getStudent } from "@/lib/auth";
import { getStudentProfile } from "@/lib/queries";
import { ok, fail } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const student = await getStudent();
  if (!student) return fail("غير مسجل الدخول", 401);
  return ok({ student, ...(await getStudentProfile(student.id)) });
}
