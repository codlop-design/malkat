"use client";

import type { ReactNode } from "react";

import type { AuthUser } from "@/src/features/auth/types";
import { TeacherNavigationContent } from "@/src/features/teacher/components/TeacherNavigation";

type TeacherShellProps = {
  user: AuthUser;
  children: ReactNode;
};

export default function TeacherShell({ user, children }: TeacherShellProps) {
  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#F7FAF9] py-6 sm:py-8" dir="rtl">
      <div className="container">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="sticky top-24 hidden max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-3xl border border-primary/15 bg-white p-4 shadow-[0_12px_32px_rgba(0,128,117,0.06)] lg:block">
            <TeacherNavigationContent user={user} />
          </aside>

          <section className="min-w-0">{children}</section>
        </div>
      </div>
    </div>
  );
}
