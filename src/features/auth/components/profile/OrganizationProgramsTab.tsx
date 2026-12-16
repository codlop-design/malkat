"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen } from "lucide-react";

import BookLoader from "@/src/components/BookLoader";
import {
  getOrganizationCourses,
} from "@/src/features/organization/api/teachersClient";
import type { OrganizationCourse } from "@/src/features/organization/types/teachers";

export default function OrganizationProgramsTab() {
  const [courses, setCourses] = useState<OrganizationCourse[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getOrganizationCourses(controller.signal)
      .then((response) => {
        if (controller.signal.aborted) return;
        if (!response.success || !Array.isArray(response.data)) {
          throw new Error(response.message || "تعذر تحميل البرامج");
        }
        setCourses(response.data);
        setStatus("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("error");
      });

    return () => controller.abort();
  }, [retry]);

  return (
    <div>
      <h1 className="profile-section-title">برامجي</h1>
      {status === "loading" ? (
        <div className="profile-empty"><BookLoader label="جارٍ تحميل البرامج…" /></div>
      ) : null}
      {status === "error" ? (
        <div className="profile-empty" role="alert">
          <p>تعذر تحميل برامج الجهة</p>
          <button
            type="button"
            onClick={() => {
              setStatus("loading");
              setRetry((value) => value + 1);
            }}
          >
            إعادة المحاولة
          </button>
        </div>
      ) : null}
      {status === "ready" && courses.length > 0 ? (
        <div className="profile-program-grid">
          {courses.map((course) => (
            <article key={course.slug} className="profile-program-card">
              <div className="profile-program-image flex items-center justify-center" aria-hidden="true">
                <BookOpen className="size-12 text-[#00655c]" strokeWidth={1.5} />
              </div>
              <div className="profile-program-body">
                <h2>{course.title}</h2>
                <p>برنامج تابع للجهة</p>
              </div>
              <div className="profile-program-footer">
                <Link href={`/organization/courses/${encodeURIComponent(course.slug)}`}>
                  شاهد البرنامج
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : null}
      {status === "ready" && courses.length === 0 ? (
        <div className="profile-empty">
          <p>لا توجد برامج مرتبطة بالجهة حاليًا</p>
        </div>
      ) : null}
    </div>
  );
}
