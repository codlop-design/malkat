import { Award, BookOpen, ClipboardCheck, Users } from "lucide-react";
import Link from "next/link";

import { cn } from "@/src/lib/utils";

export type TeacherCourseActionMode =
  | "qualified"
  | "unqualified"
  | "organization"
  | null;

type TeacherCourseActionsProps = {
  mode: Exclude<TeacherCourseActionMode, null>;
  continueLearningHref?: string;
  compact?: boolean;
};

export default function TeacherCourseActions({
  mode,
  continueLearningHref,
  compact = false,
}: TeacherCourseActionsProps) {
  const heightClass = compact ? "h-11 text-sm" : "h-12 text-sm";

  if (mode === "organization") {
    return (
      <div className={continueLearningHref ? "grid grid-cols-2 gap-2.5" : ""}>
        {continueLearningHref ? (
          <Link
            href={continueLearningHref}
            className={cn(
              "inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 font-semibold text-white shadow-sm transition-colors hover:bg-primary/90",
              heightClass,
            )}
          >
            <BookOpen className="size-4 shrink-0" aria-hidden />
            <span>شاهد المراحل</span>
          </Link>
        ) : null}

        <Link
          href="/organization/teachers"
          className={cn(
            "inline-flex items-center justify-center gap-2 rounded-xl border border-primary/25 bg-[#F4FAF9] px-4 font-semibold text-primary shadow-sm transition-colors hover:bg-[#E8F6F4]",
            heightClass,
            !continueLearningHref &&
              "w-full border-transparent bg-primary text-white hover:bg-primary/90",
          )}
        >
          <Users className="size-4 shrink-0" aria-hidden />
          <span>المعلمين</span>
        </Link>
      </div>
    );
  }

  if (mode === "unqualified") {
    return (
      <Link
        href="/teacher/qualification"
        className={cn(
          "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 font-semibold text-white shadow-sm transition-colors hover:bg-amber-600",
          heightClass,
        )}
      >
        <Award className="size-4 shrink-0" aria-hidden />
        <span>استكمال التأهيل</span>
      </Link>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2.5">
      <Link
        href="/teacher/students"
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 font-semibold text-white shadow-sm transition-colors hover:bg-primary/90",
          heightClass,
        )}
      >
        <Users className="size-4 shrink-0" aria-hidden />
        <span>طلابي</span>
      </Link>

      <Link
        href="/teacher/corrections"
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-xl border border-primary/25 bg-[#F4FAF9] px-4 font-semibold text-primary shadow-sm transition-colors hover:bg-[#E8F6F4]",
          heightClass,
        )}
      >
        <ClipboardCheck className="size-4 shrink-0" aria-hidden />
        <span>التسليمات</span>
      </Link>
    </div>
  );
}
