"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import BookLoader from "@/src/components/BookLoader";

import {
  createTeacherStudent,
  updateTeacherStudent,
} from "@/src/features/teacher/api/studentsClient";
import type {
  TeacherCourseSummary,
  TeacherStudentItem,
} from "@/src/features/teacher/types";

type TeacherStudentFormModalProps = {
  open: boolean;
  editingStudent: TeacherStudentItem | null;
  availableCourses: TeacherCourseSummary[];
  onClose: () => void;
  onSuccess: () => Promise<void> | void;
};

const SAUDI_PHONE_REGEX = /^5[0-9]{8}$/;

export default function TeacherStudentFormModal(
  props: TeacherStudentFormModalProps,
) {
  if (!props.open) {
    return null;
  }

  return (
    <TeacherStudentFormModalContent
      key={props.editingStudent?.slug ?? "new"}
      editingStudent={props.editingStudent}
      availableCourses={props.availableCourses}
      onClose={props.onClose}
      onSuccess={props.onSuccess}
    />
  );
}

function TeacherStudentFormModalContent({
  editingStudent,
  availableCourses,
  onClose,
  onSuccess,
}: Omit<TeacherStudentFormModalProps, "open">) {
  const [name, setName] = useState(editingStudent?.name ?? "");
  const [email, setEmail] = useState(editingStudent?.email ?? "");
  const [phone, setPhone] = useState(editingStudent?.phone ?? "");
  const [selectedCourses, setSelectedCourses] = useState<string[]>(() => {
    if (editingStudent) {
      return editingStudent.courses.length > 0
        ? editingStudent.courses.map((c) => c.slug)
        : availableCourses.map((c) => c.slug);
    }
    return availableCourses.length === 1 ? [availableCourses[0].slug] : [];
  });
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function toggleCourse(slug: string) {
    setSelectedCourses((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 3) {
      setError("اسم الطالب يجب أن لا يقل عن 3 أحرف.");
      return;
    }

    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("يرجى إدخال بريد إلكتروني صحيح.");
      return;
    }

    if (!SAUDI_PHONE_REGEX.test(trimmedPhone)) {
      setError("رقم الجوال يجب أن يبدأ بـ 5 ويتكون من 9 أرقام (مثال: 512345678).");
      return;
    }

    if (selectedCourses.length === 0) {
      setError("يرجى اختيار برنامج واحد على الأقل.");
      return;
    }

    setIsSubmitting(true);
    const payload = {
      name: trimmedName,
      email: trimmedEmail,
      phone_code: "966",
      phone: trimmedPhone,
      course_slugs: selectedCourses,
    };

    const result = editingStudent
      ? await updateTeacherStudent(editingStudent.slug, payload)
      : await createTeacherStudent(payload);

    setIsSubmitting(false);

    if (!result.success) {
      setError(result.message);
      return;
    }

    toast.success(result.message);
    onClose();
    await onSuccess();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-form-modal-title"
    >
      <div
        className="w-full max-w-lg rounded-3xl border border-[#E5EFED] bg-white p-6 shadow-2xl"
        dir="rtl"
      >
        <div className="flex items-center justify-between border-b border-[#EEF4F3] pb-4">
          <h2
            id="student-form-modal-title"
            className="text-lg font-bold text-[#171717]"
          >
            {editingStudent ? "تعديل بيانات الطالب" : "إضافة طالب جديد"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="flex size-8 items-center justify-center rounded-full text-[#6B7280] transition hover:bg-[#F3F4F6] hover:text-[#171717]"
            aria-label="إغلاق"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
          {error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {error}
            </div>
          ) : null}

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#374151]">
              اسم الطالب
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isSubmitting}
              placeholder="أدخل اسم الطالب ثلاثياً"
              className="w-full rounded-2xl border border-[#D9E5E3] bg-[#FAFDFC] px-4 py-2.5 text-sm text-[#171717] outline-none transition focus:border-primary focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#374151]">
              البريد الإلكتروني
            </label>
            <input
              type="email"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isSubmitting}
              placeholder="student@example.com"
              className="w-full rounded-2xl border border-[#D9E5E3] bg-[#FAFDFC] px-4 py-2.5 text-left text-sm text-[#171717] outline-none transition focus:border-primary focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#374151]">
              رقم الجوال
            </label>
            <div className="flex items-center overflow-hidden rounded-2xl border border-[#D9E5E3] bg-[#FAFDFC] focus-within:border-primary focus-within:bg-white">
              <input
                type="tel"
                dir="ltr"
                maxLength={9}
                value={phone}
                onChange={(e) =>
                  setPhone(e.target.value.replace(/[^0-9]/g, ""))
                }
                disabled={isSubmitting}
                placeholder="5********"
                className="w-full bg-transparent px-4 py-2.5 text-left text-sm text-[#171717] outline-none"
              />
              <span
                dir="ltr"
                className="border-r border-[#D9E5E3] bg-[#F1F6F5] px-3 py-2.5 text-xs font-bold text-[#4B5563]"
              >
                +966
              </span>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#374151]">
              البرنامج المسجل فيه
            </label>
            {availableCourses.length === 0 ? (
              <p className="text-xs text-rose-600">
                لا توجد برامج مسندة لحسابك حالياً.
              </p>
            ) : availableCourses.length === 1 ? (
              <div className="rounded-2xl border border-[#E5EFED] bg-[#F4FAF9] px-4 py-2.5 text-sm font-semibold text-primary">
                {availableCourses[0].title}
              </div>
            ) : (
              <div className="flex flex-col gap-2 rounded-2xl border border-[#D9E5E3] bg-[#FAFDFC] p-3">
                {availableCourses.map((course) => (
                  <label
                    key={course.slug}
                    className="flex cursor-pointer items-center gap-2.5 text-sm text-[#171717]"
                  >
                    <input
                      type="checkbox"
                      checked={selectedCourses.includes(course.slug)}
                      onChange={() => toggleCourse(course.slug)}
                      disabled={isSubmitting}
                      className="size-4 accent-primary"
                    />
                    <span>{course.title}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="mt-2 flex items-center justify-end gap-2.5 border-t border-[#EEF4F3] pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-full border border-[#D5E3E0] px-5 py-2 text-xs font-bold text-[#4B5563] transition hover:bg-[#F3F4F6]"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={isSubmitting || availableCourses.length === 0}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <BookLoader size="xs" showLabel={false} label="جارٍ حفظ بيانات الطالب" />
                  <span>جاري الحفظ...</span>
                </>
              ) : (
                <span>{editingStudent ? "حفظ التعديلات" : "إضافة الطالب"}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
