import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default function TeacherFoundationRedirectPage() {
  redirect("/teacher/qualification?step=2");
}
