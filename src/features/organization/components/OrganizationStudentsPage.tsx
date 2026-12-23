"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Search,
  UsersRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import BookLoader from "@/src/components/BookLoader";
import {
  createOrganizationStudent,
  getOrganizationStudentError,
  getOrganizationStudents,
  toggleOrganizationStudentStatus,
  updateOrganizationStudent,
} from "@/src/features/organization/api/organizationStudentsClient";
import {
  getOrganizationStudentProgress,
} from "@/src/features/organization/api/progressClient";
import { getOrganizationTeachers } from "@/src/features/organization/api/teachersClient";
import type { OrganizationTeacher } from "@/src/features/organization/types/teachers";
import type { OrganizationStudentProgress } from "@/src/features/organization/types/progress";
import { ConfirmStatusModal } from "./OrganizationTeachersPage";

type StudentStatusFilter = "all" | "active" | "inactive";
type LookupsState = { status: "loading" } | { status: "success"; teachers: OrganizationTeacher[] } | { status: "error"; message: string };
type ListState = { status: "loading" } | { status: "success"; requestKey: string; students: OrganizationStudentProgress[]; total: number; page: number; lastPage: number } | { status: "error"; requestKey: string; message: string; kind: "unauthorized" | "forbidden" | "error" };

const PAGE_SIZE = 10;
const phonePattern = /^5[0-9]{8}$/;
const studentSchema = z.object({
  name: z.string().trim().min(3, "اسم الطالب يجب ألا يقل عن 3 أحرف.").max(255, "اسم الطالب طويل جدًا."),
  email: z.string().trim().email("أدخل بريدًا إلكترونيًا صحيحًا.").max(255, "البريد الإلكتروني طويل جدًا."),
  phone: z.string().trim().regex(phonePattern, "رقم الجوال يجب أن يبدأ بـ 5 ويتكون من 9 أرقام."),
  teacher_slug: z.string(),
  course_slugs: z.array(z.string()),
});
type StudentFormValues = z.infer<typeof studentSchema>;

const inputClass = "w-full rounded-xl border border-[#bdc9c6] bg-white px-4 py-3 text-sm outline-none transition placeholder:text-[#8b9693] focus:border-[#007c70] focus:ring-2 focus:ring-[#007c70]/10 disabled:bg-[#f2f6f5]";

function StudentModal({
  student,
  organizationName,
  teachers,
  loadingLookups,
  lookupError,
  onRetryLookups,
  onClose,
  onSaved,
}: {
  student: OrganizationStudentProgress | null;
  organizationName: string;
  teachers: OrganizationTeacher[];
  loadingLookups: boolean;
  lookupError: string;
  onRetryLookups: () => void;
  onClose: () => void;
  onSaved: (saved: OrganizationStudentProgress, isNew: boolean) => Promise<void>;
}) {
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);
  const currentTeacherSlug = student?.teacher?.slug ?? "";
  const availableTeachers = teachers.filter((teacher) => teacher.is_active && teacher.status === "accepted");
  const teacherBySlug = useMemo(() => new Map(teachers.map((teacher) => [teacher.slug, teacher])), [teachers]);
  const { register, handleSubmit, control, setValue, setError, clearErrors, formState: { errors } } = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      name: student?.name ?? "",
      email: student?.email ?? "",
      phone: student?.phone ?? "",
      teacher_slug: currentTeacherSlug,
      course_slugs: student?.courses.map((course) => course.slug) ?? [],
    },
  });
  const selectedTeacherSlug = useWatch({ control, name: "teacher_slug" });
  const selectedCourseSlugs = useWatch({ control, name: "course_slugs" });
  const selectedTeacher = teacherBySlug.get(selectedTeacherSlug);
  const coursesForTeacher = selectedTeacher?.courses ?? [];
  const currentCourseSlugs = student?.courses.map((course) => course.slug) ?? [];
  const coursesChanged = Boolean(student) && [...selectedCourseSlugs].sort().join("|") !== [...currentCourseSlugs].sort().join("|");

  function chooseTeacher(value: string) {
    setValue("teacher_slug", value, { shouldDirty: true, shouldValidate: true });
    if (value !== currentTeacherSlug) setValue("course_slugs", [], { shouldDirty: true, shouldValidate: true });
    clearErrors(["teacher_slug", "course_slugs"]);
  }

  async function submit(values: StudentFormValues) {
    clearErrors(["teacher_slug", "course_slugs"]);
    setServerError("");
    const selected = teacherBySlug.get(values.teacher_slug);
    const assignmentIsChanging = Boolean(selected && values.teacher_slug !== currentTeacherSlug);
    if (!student && (!selected || !selected.is_active || selected.status !== "accepted")) {
      setError("teacher_slug", { message: "اختر معلمًا نشطًا ومعتمدًا من الجهة." });
      return;
    }
    if (assignmentIsChanging && (!selected || !selected.is_active || selected.status !== "accepted")) {
      setError("teacher_slug", { message: "لا يمكن إسناد الطالب إلا إلى معلم نشط ومعتمد." });
      return;
    }
    if ((!student || assignmentIsChanging || coursesChanged) && values.course_slugs.length === 0) {
      setError("course_slugs", { message: "اختر برنامجًا واحدًا على الأقل لإسناد الطالب." });
      return;
    }
    if (selected && (!student || assignmentIsChanging || coursesChanged)) {
      const validCourses = new Set(selected.courses.map((course) => course.slug));
      if (values.course_slugs.some((slug) => !validCourses.has(slug))) {
        setError("course_slugs", { message: "اختر البرامج المسندة إلى المعلم المحدد فقط." });
        return;
      }
    }

    setSaving(true);
    try {
      const updatePayload = {
        name: values.name.trim(),
        email: values.email.trim(),
        phone_code: student?.phone_code ?? "966",
        phone: values.phone.trim(),
        ...(selected && assignmentIsChanging ? { teacher_slug: selected.slug } : {}),
        ...(selected && (!student || assignmentIsChanging || coursesChanged) ? { course_slugs: values.course_slugs } : {}),
      };
      const response = student
        ? await updateOrganizationStudent(student.slug, updatePayload)
        : selected
          ? await createOrganizationStudent({ ...updatePayload, teacher_slug: selected.slug, course_slugs: values.course_slugs })
          : null;
      if (!response) return;
      if (!response.success || !response.data) throw new Error(response.message || "تعذر حفظ بيانات الطالب.");
      await onSaved(response.data, !student);
    } catch (error) {
      const parsed = getOrganizationStudentError(error, "تعذر حفظ بيانات الطالب. حاول مرة أخرى.");
      setServerError(parsed.message);
      for (const [field, message] of Object.entries(parsed.fieldErrors)) {
        if (["name", "email", "phone", "teacher_slug", "course_slugs"].includes(field)) {
          setError(field as keyof StudentFormValues, { message });
        }
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center bg-black/45 p-3 sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="student-modal-title" className="max-h-[94vh] w-full max-w-[630px] overflow-y-auto rounded-2xl border border-[#bdc9c6] bg-white shadow-2xl">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-[#d7e1de] bg-white px-4 py-4 sm:px-6">
          <h2 id="student-modal-title" className="text-lg font-bold text-[#181d1c] sm:text-xl">{student ? "تعديل بيانات الطالب" : "إضافة طالب جديد"}</h2>
          <button type="button" disabled={saving} onClick={onClose} aria-label="إغلاق" className="rounded-full p-2 text-[#53605d] transition hover:bg-[#f0f5f2] disabled:opacity-50"><X size={19} aria-hidden /></button>
        </header>
        <form onSubmit={handleSubmit(submit)} className="space-y-4 p-4 sm:p-6">
          {serverError ? <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-800">{serverError}</div> : null}
          <div className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm leading-6 text-sky-800"><CircleAlert size={17} className="mt-1 shrink-0 text-sky-500" aria-hidden /><p>أدخل بيانات الطالب، ثم اختر المعلم والبرامج التي سيسجل فيها.</p></div>
          <label className="block text-sm font-semibold text-[#181d1c]">اسم الطالب <span className="text-rose-600">*</span><input {...register("name")} disabled={saving} className={`${inputClass} mt-2`} placeholder="مثال: عمر خالد" />{errors.name ? <span className="mt-1 block text-xs font-normal text-rose-600">{errors.name.message}</span> : null}</label>
          <label className="block text-sm font-semibold text-[#181d1c]">البريد الإلكتروني <span className="text-rose-600">*</span><input {...register("email")} type="email" dir="ltr" disabled={saving} className={`${inputClass} mt-2 text-left`} placeholder="student@example.com" />{errors.email ? <span className="mt-1 block text-xs font-normal text-rose-600">{errors.email.message}</span> : null}</label>
          <label className="block text-sm font-semibold text-[#181d1c]">رقم الجوال <span className="text-rose-600">*</span><div className="mt-2 flex overflow-hidden rounded-xl border border-[#bdc9c6] focus-within:border-[#007c70]"><input {...register("phone", { setValueAs: (value: unknown) => typeof value === "string" ? value.replace(/\D/g, "").slice(0, 9) : "" })} type="tel" inputMode="numeric" dir="ltr" maxLength={9} disabled={saving} className="min-w-0 flex-1 px-4 py-3 text-left text-sm outline-none" placeholder="5XXXXXXXX" /><span dir="ltr" className="border-r border-[#d4dfdc] bg-[#f1f6f5] px-4 py-3 text-sm">+966</span></div>{errors.phone ? <span className="mt-1 block text-xs font-normal text-rose-600">{errors.phone.message}</span> : null}</label>

          <label className="block text-sm font-semibold text-[#181d1c]">اختيار المعلم <span className={!student ? "text-rose-600" : "text-[#687371]"}>{student ? "(اختياري عند الإبقاء على الإسناد الحالي)" : "*"}</span>
            <span className="relative mt-2 block">
              <select value={selectedTeacherSlug} onChange={(event) => chooseTeacher(event.target.value)} disabled={saving || loadingLookups} className={`${inputClass} appearance-none pl-10`}>
                <option value="">{student ? student.teacher ? "الإبقاء على المعلم الحالي" : `${organizationName} — الإسناد الحالي` : "اختَر المعلم"}</option>
                {student?.teacher && !availableTeachers.some((teacher) => teacher.slug === student.teacher?.slug) ? <option value={student.teacher.slug}>{student.teacher.name} — الإسناد الحالي</option> : null}
                {availableTeachers.map((teacher) => <option key={teacher.slug} value={teacher.slug}>{teacher.name} — {teacher.students_count} طالب مسند</option>)}
              </select>
              <ChevronDown size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#53605d]" aria-hidden />
            </span>
            {!student ? <p className="mt-1 text-xs leading-5 text-[#687371]">اختر معلمًا نشطًا ومعتمدًا لإسناد الطالب إليه.</p> : student.teacher ? <p className="mt-1 text-xs leading-5 text-[#687371]">اترك المعلم الحالي أو اختر معلمًا آخر.</p> : <p className="mt-1 text-xs leading-5 text-[#687371]">الطالب مسند حاليًا إلى {organizationName}. يمكنك اختيار معلم لإسناده إليه.</p>}
            {errors.teacher_slug ? <span className="mt-1 block text-xs font-normal text-rose-600">{errors.teacher_slug.message}</span> : null}
          </label>

          {selectedTeacher ? <fieldset className="rounded-xl border border-[#d7e1de] p-3 sm:p-4"><legend className="px-1 text-sm font-semibold text-[#181d1c]">البرامج التي سيسجل فيها الطالب <span className="text-rose-600">*</span></legend><p className="mb-2 text-xs text-[#687371]">اختر من البرامج المتاحة لدى {selectedTeacher.name}.</p>{coursesForTeacher.length ? <div className="space-y-1">{coursesForTeacher.map((course) => <label key={course.slug} className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm hover:bg-[#f4f8f7]"><input type="checkbox" value={course.slug} {...register("course_slugs")} disabled={saving} className="size-4 accent-[#007c70]" /><span>{course.title}</span></label>)}</div> : <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">لا توجد برامج مسندة لهذا المعلم.</p>}{errors.course_slugs ? <span className="mt-1 block text-xs text-rose-600">{errors.course_slugs.message}</span> : null}<p className="mt-3 border-t border-[#e8eeec] pt-3 text-xs text-[#687371]">عدد الطلاب المسندين حاليًا إلى المعلم: {selectedTeacher.students_count}.</p></fieldset> : null}
          {!selectedTeacher && student?.courses.length ? <div className="rounded-xl bg-[#f2f7f5] p-3 text-sm text-[#3e4947]"><p className="font-semibold">البرامج الحالية</p><p className="mt-1">{student.courses.map((course) => course.title).join("، ")}</p></div> : null}
          {loadingLookups ? <p className="text-xs text-[#687371]">جارٍ تحميل المعلمين والبرامج…</p> : null}
          {lookupError ? <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"><p>{lookupError}</p><button type="button" onClick={onRetryLookups} className="mt-2 font-semibold underline">إعادة المحاولة</button></div> : null}
          <footer className="sticky bottom-0 flex justify-start gap-2 border-t border-[#e6ecea] bg-white pt-4">
            <button type="button" disabled={saving} onClick={onClose} className="min-h-11 rounded-xl border border-[#bdc9c6] bg-white px-5 text-sm font-semibold text-[#181d1c] hover:bg-[#f4f8f7] disabled:opacity-60">إلغاء</button>
            <button type="submit" disabled={saving || loadingLookups || Boolean(lookupError)} className="inline-flex min-h-11 min-w-36 items-center justify-center gap-2 rounded-xl bg-[#00655c] px-5 text-sm font-semibold text-white hover:bg-[#00574f] disabled:opacity-60">{saving ? <><BookLoader size="xs" tone="inverse" showLabel={false} label="جارٍ الحفظ" /> جارٍ الحفظ…</> : student ? "حفظ التعديلات" : "إضافة الطالب"}</button>
          </footer>
        </form>
      </section>
    </div>
  );
}

function StudentAccountBadge({ isActive }: { isActive: boolean }) {
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${isActive ? "bg-[#d1f6e7] text-[#006b4d]" : "bg-[#edf1ef] text-[#53605d]"}`}>{isActive ? "نشط" : "موقوف"}</span>;
}

function StudentEmptyState({ organizationName, onAdd }: { organizationName: string; onAdd: () => void }) {
  return <section className="mx-auto flex max-w-[736px] flex-col items-center rounded-2xl border border-[#bdc9c6] bg-white px-5 py-10 text-center shadow-[0_1px_2px_rgba(24,29,28,0.04)] sm:px-10 sm:py-12"><span className="flex size-20 items-center justify-center rounded-full bg-[#dcefed] text-[#00655c]"><UsersRound size={40} strokeWidth={1.6} aria-hidden /></span><h2 className="mt-5 text-xl font-bold text-[#181d1c]">لا يوجد طلاب مسجلون بعد</h2><p className="mt-2 max-w-xl text-sm leading-6 text-[#586260]">أضف أول طالب في {organizationName} وأسنده إلى معلم معتمد ليتم إنشاء حسابه الخاص وبدء التعلم.</p><button type="button" onClick={onAdd} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#00655c] px-5 text-sm font-semibold text-white hover:bg-[#00574f]"><Image src="/user-add-01-white.svg" alt="" width={18} height={18} aria-hidden />إضافة طالب</button></section>;
}

export default function OrganizationStudentsPage({
  organizationName,
  initialOpenAdd = false,
  initialSearch = "",
  initialStatus = "all",
  initialPage = 1,
  initialTeacherSlug = "",
}: {
  organizationName: string;
  initialOpenAdd?: boolean;
  initialSearch?: string;
  initialStatus?: StudentStatusFilter;
  initialPage?: number;
  initialTeacherSlug?: string;
}) {
  const router = useRouter();
  const [students, setStudents] = useState<ListState>({ status: "loading" });
  const [lookups, setLookups] = useState<LookupsState>({ status: "loading" });
  const [filter, setFilter] = useState<StudentStatusFilter>(initialStatus);
  const [teacherSlug, setTeacherSlug] = useState(initialTeacherSlug);
  const [searchText, setSearchText] = useState(initialSearch);
  const [submittedSearch, setSubmittedSearch] = useState(initialSearch);
  const [page, setPage] = useState(initialPage);
  const [reload, setReload] = useState(0);
  const [studentModalOpen, setStudentModalOpen] = useState(initialOpenAdd);
  const [editingStudent, setEditingStudent] = useState<OrganizationStudentProgress | null>(null);
  const [confirmStudent, setConfirmStudent] = useState<OrganizationStudentProgress | null>(null);
  const [busySlug, setBusySlug] = useState("");
  const [uncertainStatusSlug, setUncertainStatusSlug] = useState("");
  const [detailLoadingSlug, setDetailLoadingSlug] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const requestKey = JSON.stringify([page, filter, teacherSlug, submittedSearch, reload]);

  const loadLookups = useCallback(async () => {
    try {
      const teacherFirstPage = await getOrganizationTeachers({ page: 1, per_page: 100 });
      if (!teacherFirstPage.success || !Array.isArray(teacherFirstPage.data)) throw new Error(teacherFirstPage.message || "تعذر تحميل المعلمين.");
      const remainingPages = Array.from({ length: Math.max(0, teacherFirstPage.pagination.last_page - 1) }, (_, index) => index + 2);
      const rest = await Promise.all(remainingPages.map((nextPage) => getOrganizationTeachers({ page: nextPage, per_page: 100 })));
      const allTeachers = [
        ...teacherFirstPage.data,
        ...rest.flatMap((response) => response.success && Array.isArray(response.data) ? response.data : []),
      ];
      setLookups({ status: "success", teachers: allTeachers });
    } catch (error) {
      setLookups({ status: "error", message: getOrganizationStudentError(error, "تعذر تحميل المعلمين والبرامج.").message });
    }
  }, []);

  // The initial lookups are fetched asynchronously; their completion updates the modal state.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void loadLookups(); }, [loadLookups]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const isActive = filter === "all" ? undefined : filter === "active";
    void getOrganizationStudents({
      page,
      per_page: PAGE_SIZE,
      ...(submittedSearch ? { search: submittedSearch } : {}),
      ...(teacherSlug ? { teacher_slug: teacherSlug } : {}),
      ...(isActive === undefined ? {} : { is_active: isActive }),
    }, controller.signal).then((response) => {
      if (!active) return;
      if (!response.success || !Array.isArray(response.data)) throw new Error(response.message || "استجابة قائمة الطلاب غير صالحة.");
      const actualPage = response.pagination.current_page;
      if (actualPage !== page) setPage(actualPage);
      setStudents({ status: "success", requestKey, students: response.data, total: response.pagination.total, page: actualPage, lastPage: response.pagination.last_page });
    }).catch((error: unknown) => {
      if (!active || (error instanceof DOMException && error.name === "AbortError")) return;
      const parsed = getOrganizationStudentError(error, "تعذر تحميل قائمة الطلاب.");
      setStudents({ status: "error", requestKey, message: parsed.message, kind: parsed.status === 401 ? "unauthorized" : parsed.status === 403 ? "forbidden" : "error" });
    });
    return () => { active = false; controller.abort(); };
  }, [filter, page, requestKey, submittedSearch, teacherSlug]);

  async function openEdit(student: OrganizationStudentProgress) {
    setDetailLoadingSlug(student.slug);
    try {
      const response = await getOrganizationStudentProgress(student.slug);
      if (!response.success || !response.data) throw new Error(response.message || "تعذر تحميل بيانات الطالب.");
      setEditingStudent(response.data);
      setStudentModalOpen(true);
    } catch (error) {
      toast.error(getOrganizationStudentError(error, "تعذر تحميل بيانات الطالب للتعديل.").message);
    } finally {
      setDetailLoadingSlug("");
    }
  }

  async function saveStudent(saved: OrganizationStudentProgress, isNew: boolean) {
    setStudentModalOpen(false);
    setEditingStudent(null);
    if (isNew) {
      const teacherName = saved.teacher?.name ?? organizationName;
      setSuccessMessage(`تمت إضافة الطالب «${saved.name}» بنجاح وإسناده إلى «${teacherName}».`);
    } else {
      setSuccessMessage("");
      toast.success(`تم تحديث بيانات الطالب «${saved.name}» بنجاح.`);
    }
    if (isNew) {
      setSearchText("");
      setSubmittedSearch("");
      setTeacherSlug("");
      setFilter("all");
    }
    setPage(1);
    setReload((value) => value + 1);
    await loadLookups();
    router.refresh();
  }

  function updateStudentInCurrentPage(student: OrganizationStudentProgress) {
    setStudents((current) => current.status === "success"
      ? { ...current, students: current.students.map((item) => item.slug === student.slug ? student : item) }
      : current);
  }

  async function toggleStudent() {
    if (!confirmStudent) return;
    const target = confirmStudent;
    setBusySlug(target.slug);
    try {
      const result = await toggleOrganizationStudentStatus(target.slug);
      updateStudentInCurrentPage({ ...target, is_active: result.is_active });
      setConfirmStudent(null);
      setUncertainStatusSlug("");
      toast.success(result.message);
      setReload((value) => value + 1);
      router.refresh();
    } catch (error) {
      toast.error(getOrganizationStudentError(error, "تعذر تحديث حالة الطالب.").message);
      try {
        const latest = await getOrganizationStudentProgress(target.slug);
        updateStudentInCurrentPage(latest.data);
        setConfirmStudent(null);
        setUncertainStatusSlug("");
        setReload((value) => value + 1);
      } catch {
        setUncertainStatusSlug(target.slug);
      }
    } finally {
      setBusySlug("");
    }
  }

  async function refreshUncertainStatus() {
    if (!confirmStudent) return;
    const target = confirmStudent;
    setBusySlug(target.slug);
    try {
      const latest = await getOrganizationStudentProgress(target.slug);
      updateStudentInCurrentPage(latest.data);
      setConfirmStudent(null);
      setUncertainStatusSlug("");
      setReload((value) => value + 1);
      toast.success("تم التحقق من حالة حساب الطالب الحالية.");
    } catch (error) {
      toast.error(getOrganizationStudentError(error, "تعذر التحقق من حالة الطالب.").message);
    } finally {
      setBusySlug("");
    }
  }

  function applySearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSubmittedSearch(searchText.trim());
  }

  function openAdd() {
    setEditingStudent(null);
    setStudentModalOpen(true);
  }

  function closeStudentModal() {
    setStudentModalOpen(false);
    setEditingStudent(null);
    if (initialOpenAdd) router.replace("/organization/students", { scroll: false });
  }

  const loadingStudents = students.status === "loading" ? true : students.requestKey !== requestKey;
  const currentList = students.status === "success" && !loadingStudents ? students : null;
  const lastPage = currentList?.lastPage ?? 1;
  const listCount = currentList?.total ?? 0;
  const currentStudents = currentList?.students ?? [];
  const emptyList = currentList?.total === 0 && !submittedSearch && filter === "all" && !teacherSlug;

  return (
    <div className="min-w-0">
      <nav aria-label="مسار التصفح" className="mb-5 flex flex-wrap items-center gap-2 text-sm text-[#53605d]"><Link href="/organization/dashboard" className="hover:text-[#007c70]">لوحة الجهة</Link><ChevronLeft size={14} aria-hidden /><span aria-current="page" className="font-medium text-[#006b62]">إدارة الطلاب</span></nav>

      <header className="flex flex-col justify-between gap-4 rounded-3xl border border-primary/15 bg-linear-to-l from-[#0F4C46] to-primary p-5 text-white shadow-[0_18px_42px_rgba(0,128,117,0.18)] sm:flex-row sm:items-center sm:p-7">
        <div><div className="flex flex-wrap items-center gap-3"><h1 className="text-2xl font-bold text-white sm:text-3xl">إدارة الطلاب</h1><span className="rounded-full bg-white/15 px-3 py-1 text-sm font-semibold text-white backdrop-blur-xs">{listCount} {listCount === 1 ? "طالب" : "طلاب"}</span></div><p className="mt-2 text-sm text-white/85">إدارة حسابات الطلاب والمعلمين المسؤولين عنهم.</p></div>
        <button type="button" onClick={openAdd} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#0F4C46] shadow-xs transition hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"><Image src="/user-add-01-white.svg" alt="" width={18} height={18} className="brightness-0" aria-hidden />إضافة طالب</button>
      </header>

      {successMessage ? <div role="status" className="mt-4 flex items-start gap-2 rounded-xl border border-[#0f7b5866] bg-[#d3f7e8] px-4 py-3 text-sm leading-6 text-[#044d36]"><Check size={18} className="mt-1 shrink-0" aria-hidden /><span>{successMessage}</span><button type="button" onClick={() => setSuccessMessage("")} aria-label="إغلاق" className="mr-auto rounded p-1 hover:bg-black/5"><X size={16} aria-hidden /></button></div> : null}

      {emptyList ? <div className="mt-6"><StudentEmptyState organizationName={organizationName} onAdd={openAdd} /></div> : (
        <section className="mt-5 overflow-hidden rounded-xl border border-[#bdc9c6] bg-white shadow-[0_1px_2px_rgba(24,29,28,0.03)]" aria-label="قائمة الطلاب" aria-busy={loadingStudents}>
          <div className="flex flex-col gap-3 border-b border-[#d5dfdc] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="flex flex-col gap-2 sm:flex-row">
              <form className="flex w-full gap-2 sm:w-[318px]" onSubmit={applySearch}><label className="relative flex-1"><span className="sr-only">ابحث باسم الطالب أو البريد أو الجوال</span><Search size={17} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#687371]" aria-hidden /><input value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="بحث باسم الطالب أو البريد أو الجوال" className={`${inputClass} h-[42px] py-2 pr-10`} /></label>
              </form>
              {lookups.status === "success" ? <label className="sr-only" htmlFor="student-teacher-filter">تصفية حسب المعلم</label> : null}
              {lookups.status === "success" ? <span className="relative block w-full sm:w-auto"><select id="student-teacher-filter" value={teacherSlug} onChange={(event) => { setTeacherSlug(event.target.value); setPage(1); }} className="h-[42px] w-full min-w-44 appearance-none rounded-xl border border-[#bdc9c6] bg-[#f0f5f2] pr-3 pl-9 text-sm outline-none focus:border-[#007c70]"><option value="">كل المعلمين</option>{lookups.teachers.map((teacher) => <option key={teacher.slug} value={teacher.slug}>{teacher.name}</option>)}</select><ChevronDown size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#53605d]" aria-hidden /></span> : null}
            </div>
            <div role="group" aria-label="فلترة حالة الحساب" className="inline-flex max-w-full items-center gap-1 self-start overflow-x-auto rounded-2xl border border-[#bdc9c6] bg-[#f0f5f2] p-1.5 sm:self-auto">{([ ["all", "الكل"], ["active", "نشط"], ["inactive", "موقوف"] ] as const).map(([value, label]) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => { setFilter(value); setPage(1); }} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${filter === value ? "bg-[#00655c] text-white" : "text-[#454f4d] hover:bg-white/70"}`}>{label}</button>)}</div>
          </div>

          {students.status === "error" && !loadingStudents ? <div role="alert" className="m-5 flex flex-col items-center rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-800"><AlertCircle size={20} aria-hidden /><p className="mt-2">{students.message}</p>{students.kind === "error" ? <button type="button" onClick={() => setReload((value) => value + 1)} className="mt-3 font-semibold underline">إعادة المحاولة</button> : students.kind === "unauthorized" ? <Link href="/login?redirect=%2Forganization%2Fstudents" className="mt-3 font-semibold underline">تسجيل الدخول</Link> : null}</div> : loadingStudents ? <div className="flex min-h-[280px] items-center justify-center px-5 py-10"><BookLoader label="جارٍ تحميل الطلاب" /></div> : currentStudents.length === 0 ? <div className="flex flex-col items-center px-5 py-12 text-center"><span className="flex size-12 items-center justify-center rounded-full bg-[#dcefed] text-[#00655c]"><Search size={22} aria-hidden /></span><h2 className="mt-4 font-semibold text-[#181d1c]">لا توجد نتائج مطابقة</h2><p className="mt-2 text-sm text-[#53605d]">غيّر كلمات البحث أو معايير التصفية وحاول مرة أخرى.</p><button type="button" onClick={() => { setSearchText(""); setSubmittedSearch(""); setTeacherSlug(""); setFilter("all"); setPage(1); }} className="mt-4 rounded-lg border border-[#bdc9c6] px-4 py-2 text-sm font-medium text-[#00655c] hover:bg-[#f0f5f2]">مسح البحث والفلاتر</button></div> : (
            <>
              <div className="max-w-full overflow-x-auto overscroll-x-contain">
                <table className="w-full min-w-[900px] border-collapse text-right">
                  <thead className="bg-[#f0f5f2] text-xs font-semibold text-[#3e4947]"><tr><th scope="col" className="px-5 py-3 text-right">الاسم</th><th scope="col" className="px-4 py-3 text-right">المعلم</th><th scope="col" className="px-4 py-3 text-right">الإيميل أو الجوال</th><th scope="col" className="px-4 py-3 text-center">الحالة</th><th scope="col" className="min-w-48 px-4 py-3 text-left">الإجراءات</th></tr></thead>
                  <tbody className="divide-y divide-[#e5ebe9] text-sm">{currentStudents.map((student) => {
                    const responsibleTeacher = student.teacher?.name ?? `${organizationName} — متابعة مباشرة`;
                    return <tr key={student.slug} className="align-middle hover:bg-[#fbfdfc]"><th scope="row" className="max-w-56 px-5 py-4 text-right font-semibold text-[#181d1c]">{student.name}</th><td className="max-w-64 px-4 py-4 leading-6 text-[#3e4947]">{responsibleTeacher}</td><td className="px-4 py-4 text-[#3e4947]">{student.email ? <span dir="ltr" className="block text-right text-xs">{student.email}</span> : null}{student.full_phone ? <span dir="ltr" className="mt-1 block text-right text-xs">{student.full_phone}</span> : null}</td><td className="px-4 py-4 text-center"><StudentAccountBadge isActive={student.is_active} /></td><td className="px-4 py-4"><div className="flex justify-end gap-2"><button type="button" disabled={detailLoadingSlug === student.slug || busySlug === student.slug} onClick={() => void openEdit(student)} className="min-h-9 rounded-lg border border-[#bdc9c6] bg-[#f0f5f2] px-3 text-xs font-semibold text-[#00655c] transition hover:bg-[#e5efec] disabled:opacity-50">{detailLoadingSlug === student.slug ? "جارٍ التحميل…" : "تعديل"}</button><button type="button" disabled={busySlug === student.slug} onClick={() => { setConfirmStudent(student); setUncertainStatusSlug(""); }} className={`min-h-9 rounded-lg border px-3 text-xs font-semibold transition disabled:opacity-50 ${student.is_active ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100" : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"}`}>{busySlug === student.slug ? "جارٍ التحديث…" : student.is_active ? "إيقاف" : "تفعيل"}</button></div></td></tr>;
                  })}</tbody>
                </table>
              </div>
              <footer className="flex flex-col items-center justify-between gap-3 border-t border-[#e5ebe9] px-4 py-3 text-xs text-[#53605d] sm:flex-row sm:px-5"><span>عرض {((currentList?.page ?? page) - 1) * PAGE_SIZE + 1}–{Math.min((currentList?.page ?? page) * PAGE_SIZE, currentList?.total ?? 0)} من {currentList?.total ?? 0} طالب</span>{lastPage > 1 ? <nav aria-label="صفحات الطلاب" className="flex items-center gap-1"><button type="button" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))} aria-label="الصفحة السابقة" className="flex size-9 items-center justify-center rounded-lg border border-[#d7e1de] disabled:opacity-40"><ChevronRight size={16} /></button><span aria-live="polite" className="min-w-20 text-center">{page} / {lastPage}</span><button type="button" disabled={page >= lastPage} onClick={() => setPage((current) => Math.min(lastPage, current + 1))} aria-label="الصفحة التالية" className="flex size-9 items-center justify-center rounded-lg border border-[#d7e1de] disabled:opacity-40"><ChevronLeft size={16} /></button></nav> : null}</footer>
            </>
          )}
        </section>
      )}

      {studentModalOpen ? <StudentModal key={editingStudent?.slug ?? "new"} student={editingStudent} organizationName={organizationName} teachers={lookups.status === "success" ? lookups.teachers : []} loadingLookups={lookups.status === "loading"} lookupError={lookups.status === "error" ? lookups.message : ""} onRetryLookups={() => { setLookups({ status: "loading" }); void loadLookups(); }} onClose={closeStudentModal} onSaved={saveStudent} /> : null}
      {confirmStudent ? <ConfirmStatusModal teacher={confirmStudent} entityLabel="الطالب" isActive={confirmStudent.is_active} busy={busySlug === confirmStudent.slug} uncertain={uncertainStatusSlug === confirmStudent.slug} onClose={() => { setConfirmStudent(null); setUncertainStatusSlug(""); }} onConfirm={() => void toggleStudent()} onRefresh={() => void refreshUncertainStatus()} /> : null}
    </div>
  );
}
