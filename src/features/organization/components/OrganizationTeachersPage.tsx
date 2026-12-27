"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import Link from "next/link";
import { z } from "zod";
import {
  AlertCircle, BookOpen, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight,
  Mail, Phone, Search, UsersRound, X,
} from "lucide-react";
import { toast } from "sonner";
import BookLoader from "@/src/components/BookLoader";
import { getOrganizationTeacherFoundationProgress } from "@/src/features/organization/api/teacherFoundationClient";
import {
  createOrganizationTeacher, getOrganizationCourses, getOrganizationTeacher,
  getOrganizationTeacherError, getOrganizationTeachers,
  toggleOrganizationTeacherStatus, updateOrganizationTeacher,
} from "@/src/features/organization/api/teachersClient";
import { reviewOrganizationTeacherQualification } from "@/src/features/organization/api/teacherQualificationsClient";
import type { OrganizationTeacherFoundationProgress } from "@/src/features/organization/types/teacherFoundation";
import { TeacherFoundationStagesContent } from "./OrganizationTeacherFoundationStagesModal";
import type {
  OrganizationCourse, OrganizationTeacher, OrganizationTeachersPagination,
} from "@/src/features/organization/types/teachers";

const phonePattern = /^5[0-9]{8}$/;
const qualificationStatuses = ["pending", "accepted", "rejected"] as const;
const formSchema = z.object({
  name: z.string().trim().min(3, "الاسم يجب ألا يقل عن 3 أحرف.").max(255, "الاسم طويل جدًا."),
  email: z.string().trim().email("أدخل بريدًا إلكترونيًا صحيحًا."),
  phone: z.string().trim().regex(phonePattern, "رقم الجوال يجب أن يبدأ بـ 5 ويتكون من 9 أرقام."),
  course_slugs: z.array(z.string()).min(1, "اختر برنامجًا واحدًا على الأقل."),
  status: z.enum(qualificationStatuses).optional(),
  rejection_reason: z.string().optional(),
});
type TeacherForm = z.infer<typeof formSchema>;
type Filter = "all" | "active" | "inactive";

const inputClass = "w-full rounded-xl border border-[#d4dfdc] bg-white px-4 py-3 text-sm outline-none transition placeholder:text-[#9aa5a2] focus:border-[#007c70] focus:ring-2 focus:ring-[#007c70]/10 disabled:bg-[#f2f6f5]";

function getQualificationStatusClass(status: string) {
  switch (status) {
    case "accepted":
      return "bg-emerald-50 text-emerald-700";
    case "rejected":
      return "bg-rose-50 text-rose-700";
    case "pending":
      return "bg-amber-50 text-amber-800";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

function getFoundationStatusClass(status: string, isActivated?: boolean) {
  if (isActivated || status === "completed" || status === "accepted") {
    return "bg-emerald-50 text-emerald-700";
  }
  if (status === "rejected") return "bg-rose-50 text-rose-700";
  if (status === "in_progress" || status === "pending") {
    return "bg-amber-50 text-amber-800";
  }
  return "bg-slate-100 text-slate-600";
}

export function TeacherModal({
  teacher, courses, coursesLoading, coursesError, onRetryCourses, onClose, onSaved,
}: {
  teacher: OrganizationTeacher | null;
  courses: OrganizationCourse[];
  coursesLoading: boolean;
  coursesError: string;
  onRetryCourses: () => void;
  onClose: () => void;
  onSaved: (teacher: OrganizationTeacher, isNew: boolean) => Promise<void>;
}) {
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);
  const { register, handleSubmit, setError, setValue, getValues, control, formState: { errors } } = useForm<TeacherForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: teacher?.name ?? "", email: teacher?.email ?? "",
      phone: teacher?.phone ?? "",
      course_slugs: teacher?.courses.map((course) => course.slug) ?? (courses.length === 1 ? [courses[0].slug] : []),
      status: qualificationStatuses.find((status) => status === teacher?.status) ?? "pending",
      rejection_reason: "",
    },
  });
  const selectedStatus = useWatch({ control, name: "status" });

  useEffect(() => {
    if (!teacher && courses.length === 1 && getValues("course_slugs").length === 0) {
      setValue("course_slugs", [courses[0].slug], { shouldValidate: true });
    }
  }, [courses, getValues, setValue, teacher]);

  async function submit(values: TeacherForm) {
    if (teacher && values.status === "pending" && teacher.status !== "pending") {
      setServerError("لا يمكن إعادة الحالة إلى «قيد المراجعة» من هذا النموذج؛ هذه الحالة غير متاحة في endpoint المراجعة الحالي.");
      return;
    }
    if (teacher && values.status === "rejected" && !values.rejection_reason?.trim()) {
      setError("rejection_reason", { message: "سبب الرفض مطلوب." });
      return;
    }

    setSaving(true);
    setServerError("");
    const payload = { name: values.name.trim(), email: values.email.trim(), phone: values.phone.trim(), phone_code: "966", course_slugs: values.course_slugs };
    let profileSaved = false;
    try {
      const response = teacher
        ? await updateOrganizationTeacher(teacher.slug, payload)
        : await createOrganizationTeacher(payload);
      if (!response.success || !response.data) throw new Error(response.message || "تعذر حفظ بيانات المعلم.");
      profileSaved = true;
      if (teacher && values.status && values.status !== teacher.status) {
        await reviewOrganizationTeacherQualification(
          teacher.slug,
          values.status === "rejected" ? "rejected" : "accepted",
          values.status === "rejected" ? values.rejection_reason?.trim() ?? null : null,
        );
      }
      await onSaved(response.data, !teacher);
    } catch (error) {
      const parsed = getOrganizationTeacherError(error, "تعذر حفظ بيانات المعلم. حاول مرة أخرى.");
      setServerError(profileSaved ? `تم حفظ بيانات المعلم، لكن تعذر تحديث حالة التأهيل: ${parsed.message}` : parsed.message);
      for (const [field, message] of Object.entries(parsed.fieldErrors)) {
        if (field in values) setError(field as keyof TeacherForm, { message });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="teacher-form-title" className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#d8e2df] bg-white shadow-2xl">
        <header className="flex items-center justify-between border-b border-[#e9efed] px-6 py-5">
          <div><p className="text-xs font-semibold text-[#007c70]">إدارة المعلمين</p><h2 id="teacher-form-title" className="mt-1 text-xl font-bold">{teacher ? "تعديل بيانات المعلم" : "إضافة معلم"}</h2></div>
          <button type="button" disabled={saving} onClick={onClose} aria-label="إغلاق" className="rounded-full p-2 text-[#53605d] hover:bg-[#eef4f2] disabled:opacity-50"><X size={20} /></button>
        </header>
        <form onSubmit={handleSubmit(submit)} className="space-y-4 p-6">
          {serverError ? <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{serverError}</div> : null}
          <label className="block text-sm font-semibold">اسم المعلم <span className="text-rose-600">*</span><input {...register("name")} disabled={saving} className={`${inputClass} mt-2`} placeholder="أدخل اسم المعلم" />{errors.name && <span className="mt-1 block text-xs font-normal text-rose-600">{errors.name.message}</span>}</label>
          <label className="block text-sm font-semibold">البريد الإلكتروني <span className="text-rose-600">*</span><input {...register("email")} type="email" dir="ltr" disabled={saving} className={`${inputClass} mt-2 text-left`} placeholder="teacher@example.com" />{errors.email && <span className="mt-1 block text-xs font-normal text-rose-600">{errors.email.message}</span>}{!teacher ? <span className="mt-1.5 block text-s font-normal text-[#007c70] font-semibold">سيتم إرسال بيانات الدخول على البريد الإلكتروني الخاص بالمعلم.</span> : null}</label>
          <label className="block text-sm font-semibold">رقم الجوال <span className="text-rose-600">*</span><div className="mt-2 flex overflow-hidden rounded-xl border border-[#d4dfdc] focus-within:border-[#007c70]"><input {...register("phone", { setValueAs: (value: unknown) => typeof value === "string" ? value.replace(/\D/g, "").slice(0, 9) : "" })} type="tel" dir="ltr" maxLength={9} disabled={saving} className="min-w-0 flex-1 px-4 py-3 text-left text-sm outline-none" placeholder="5XXXXXXXX" /><span dir="ltr" className="border-r border-[#d4dfdc] bg-[#f1f6f5] px-4 py-3 text-sm">+966</span></div>{errors.phone && <span className="mt-1 block text-xs font-normal text-rose-600">{errors.phone.message}</span>}</label>
          {teacher ? <><label className="block text-sm font-semibold">حالة المعلم <span className="text-rose-600">*</span><span className="relative mt-2 block"><select {...register("status")} disabled={saving} className={`${inputClass} appearance-none pl-10`}><option value="pending" disabled={teacher.status !== "pending"}>قيد المراجعة</option><option value="accepted">معتمد</option><option value="rejected">مرفوض</option></select><ChevronDown size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#53605d]" aria-hidden /></span>{errors.status && <span className="mt-1 block text-xs font-normal text-rose-600">{errors.status.message}</span>}<span className="mt-1 block text-xs font-normal text-sky-700">لا يمكن تغيير حالة التأهيل بعد اعتمادها أو رفضها.</span></label>{selectedStatus === "rejected" ? <label className="block text-sm font-semibold">سبب الرفض <span className="text-rose-600">*</span><textarea {...register("rejection_reason")} disabled={saving} rows={3} className={`${inputClass} mt-2 resize-y`} placeholder="اكتب سبب الرفض" />{errors.rejection_reason && <span className="mt-1 block text-xs font-normal text-rose-600">{errors.rejection_reason.message}</span>}</label> : null}</> : null}
          <fieldset><legend className="mb-2 text-sm font-semibold">البرنامج المسجل فيه <span className="text-rose-600">*</span></legend>{coursesLoading ? <p className="rounded-xl border border-[#d4dfdc] p-3 text-sm text-[#687371]">جارٍ تحميل برامج الجهة…</p> : coursesError ? <div role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800"><p>{coursesError}</p><button type="button" onClick={onRetryCourses} className="mt-2 font-semibold underline">إعادة المحاولة</button></div> : courses.length === 0 ? <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">لا توجد برامج مسجلة لدى الجهة.</p> : <div className="space-y-2 rounded-xl border border-[#d4dfdc] p-3">{courses.map((course) => <label key={course.slug} className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm hover:bg-[#f4f8f7]"><input type="checkbox" value={course.slug} {...register("course_slugs")} disabled={saving} className="size-4 accent-[#007c70]" /><span>{course.title}</span></label>)}</div>}{errors.course_slugs && <span className="mt-1 block text-xs text-rose-600">{errors.course_slugs.message}</span>}</fieldset>
          <footer className="flex justify-start gap-3 border-t border-[#e9efed] pt-4"><button type="button" disabled={saving} onClick={onClose} className="rounded-xl border border-[#d4dfdc] px-5 py-3 text-sm font-semibold hover:bg-[#f4f8f7]">إلغاء</button><button type="submit" disabled={saving || coursesLoading || Boolean(coursesError) || courses.length === 0} className="inline-flex min-w-36 items-center justify-center gap-2 rounded-xl bg-[#007c70] px-5 py-3 text-sm font-semibold text-white hover:bg-[#00655c] disabled:opacity-60">{saving ? <><BookLoader size="xs" tone="inverse" showLabel={false} label="جارٍ الحفظ" /> جارٍ الحفظ…</> : teacher ? "حفظ التعديلات" : "إضافة المعلم"}</button></footer>
        </form>
      </section>
    </div>
  );
}

export function ConfirmStatusModal({ teacher, entityLabel = "المعلم", busy, isActive, uncertain = false, onClose, onConfirm, onRefresh }: { teacher: Pick<OrganizationTeacher, "slug" | "name">; entityLabel?: "المعلم" | "الطالب"; busy: boolean; isActive: boolean; uncertain?: boolean; onClose: () => void; onConfirm: () => void; onRefresh?: () => void }) {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 p-4">
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="toggle-title"
        className="w-full max-w-[514px] overflow-hidden rounded-xl border border-[#bdc9c6] bg-white shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-[#d7e1de] px-5 py-4">
          <h2 id="toggle-title" className="text-base font-bold text-[#181d1c]">
            {isActive ? `تأكيد إيقاف حساب ${entityLabel}` : `تأكيد إعادة تفعيل حساب ${entityLabel}`}
          </h2>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="إغلاق"
            className="rounded-full p-1.5 text-[#454f4d] transition hover:bg-[#f0f5f2] disabled:opacity-50"
          >
            <X size={18} aria-hidden />
          </button>
        </header>
        <div className="flex items-start gap-3 px-5 py-4">
          <span className={`flex size-10 shrink-0 items-center justify-center rounded-full ${isActive ? "bg-[#fce1df]" : "bg-[#d1f6e7]"}`}>
            {isActive ? <Image src="/alert-01.svg" alt="" width={22} height={22} aria-hidden /> : <CheckCircle2 size={22} className="text-emerald-700" aria-hidden />}
          </span>
          <div className="min-w-0 pt-0.5">
            <p className="text-sm font-semibold leading-6 text-[#181d1c]">
              {isActive ? `هل أنت متأكد من إيقاف حساب ${entityLabel} «${teacher.name}»؟` : `هل تريد إعادة تفعيل حساب ${entityLabel} «${teacher.name}»؟`}
            </p>
            <p className="mt-1 text-sm leading-6 text-[#687371]">
              {isActive ? `لن يتمكن ${entityLabel} من تسجيل الدخول أو متابعة مساره حتى إعادة التفعيل. لن يتغير تقدمه التعليمي.` : `سيتمكن ${entityLabel} من تسجيل الدخول ومتابعة مساره. لن يتغير تقدمه التعليمي.`}
            </p>
            {uncertain ? <p role="alert" className="mt-2 text-sm font-medium text-[#a63c16]">تعذر التحقق من نتيجة الطلب. تحقق من الحالة الحالية قبل أي محاولة أخرى.</p> : null}
          </div>
        </div>
        <div className="mx-5 border-t border-[#d7e1de]" />
        <footer className="flex justify-start gap-2 px-5 py-3">
          <button
            type="button"
            disabled={busy || uncertain}
            onClick={onConfirm}
            className={`min-w-[122px] rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition disabled:opacity-60 ${isActive ? "bg-[#ba1a1a] hover:bg-[#a01616]" : "bg-[#007c70] hover:bg-[#00655c]"}`}
          >
            {busy ? (isActive ? "جارٍ الإيقاف…" : "جارٍ التفعيل…") : uncertain ? "تحقق أولًا" : isActive ? "تأكيد الإيقاف" : "تأكيد التفعيل"}
          </button>
          {uncertain && onRefresh ? <button type="button" disabled={busy} onClick={onRefresh} className="min-w-[108px] rounded-xl border border-[#bdc9c6] px-4 py-2.5 text-sm font-semibold text-[#00655c] disabled:opacity-60">إعادة التحقق</button> : null}
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="min-w-[62px] rounded-xl border border-[#bdc9c6] bg-[#f0f5f2] px-5 py-2.5 text-sm font-semibold text-[#181d1c] transition hover:bg-[#e5efec] disabled:opacity-60"
          >
            إلغاء
          </button>
        </footer>
      </section>
    </div>
  );
}

export default function OrganizationTeachersPage({ organizationName, initialSuccess = false, initialOpenAdd = false }: { organizationName: string; initialSuccess?: boolean; initialOpenAdd?: boolean }) {
  const router = useRouter();
  const [queryWantsAdd, setQueryWantsAdd] = useState(initialOpenAdd);
  const [teachers, setTeachers] = useState<OrganizationTeacher[]>([]);
  const [pagination, setPagination] = useState<OrganizationTeachersPagination | null>(null);
  const [courses, setCourses] = useState<OrganizationCourse[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [coursesError, setCoursesError] = useState("");
  const [totalTeachersCount, setTotalTeachersCount] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [modalTeacher, setModalTeacher] = useState<OrganizationTeacher | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loadingTeacherSlug, setLoadingTeacherSlug] = useState("");
  const [detail, setDetail] = useState<OrganizationTeacher | null>(null);
  const [foundationMap, setFoundationMap] = useState<Record<string, OrganizationTeacherFoundationProgress>>({});
  const [expandedStagesTeachers, setExpandedStagesTeachers] = useState<Record<string, boolean>>({});
  const [confirmTeacher, setConfirmTeacher] = useState<OrganizationTeacher | null>(null);
  const [busySlug, setBusySlug] = useState("");
  const [uncertainStatusSlug, setUncertainStatusSlug] = useState("");
  const [success, setSuccess] = useState(initialSuccess ? "تمت إضافة المعلم بنجاح." : "");
  const perPage = 10;

  const fetchList = useCallback(async (signal?: { cancelled: boolean }) => {
    setLoading(true);
    setLoadError("");
    try {
      const response = await getOrganizationTeachers({
        page, per_page: perPage, search: submittedSearch,
        ...(filter === "all" ? {} : { is_active: filter === "active" }),
      });
      if (signal?.cancelled) return;
      setTeachers(response.data);
      setPagination(response.pagination);
      if (filter === "all" && !submittedSearch) setTotalTeachersCount(response.pagination.total);
    } catch (error) {
      if (!signal?.cancelled) setLoadError(getOrganizationTeacherError(error, "تعذر تحميل قائمة المعلمين.").message);
    } finally {
      if (!signal?.cancelled) setLoading(false);
    }
  }, [page, submittedSearch, filter]);

  useEffect(() => { const signal = { cancelled: false }; void Promise.resolve().then(() => fetchList(signal)); return () => { signal.cancelled = true; }; }, [fetchList]);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      setSubmittedSearch(search.trim());
    }, 350);
    return () => window.clearTimeout(timer);
  }, [search]);
  const loadCourses = useCallback(async () => {
    setCoursesLoading(true);
    setCoursesError("");
    try {
      const response = await getOrganizationCourses();
      if (!response.success || !Array.isArray(response.data)) throw new Error(response.message || "تعذر قراءة برامج الجهة.");
      setCourses(response.data);
    } catch (error) {
      setCoursesError(getOrganizationTeacherError(error, "تعذر تحميل البرامج المتاحة.").message);
    } finally {
      setCoursesLoading(false);
    }
  }, []);
  useEffect(() => { const signal = { cancelled: false }; void Promise.resolve().then(() => loadCourses()).finally(() => { signal.cancelled = true; }); return () => { signal.cancelled = true; }; }, [loadCourses]);
  useEffect(() => {
    const missing = teachers.filter(
      (t) => t.status === "accepted" && !t.foundation && !foundationMap[t.slug],
    );
    if (missing.length === 0) return;

    const controller = new AbortController();
    void Promise.all(
      missing.map(async (t) => {
        try {
          const data = await getOrganizationTeacherFoundationProgress(t.slug, controller.signal);
          return [t.slug, data] as const;
        } catch {
          return null;
        }
      }),
    ).then((results) => {
      if (controller.signal.aborted) return;
      const updates: Record<string, OrganizationTeacherFoundationProgress> = {};
      for (const entry of results) {
        if (entry) updates[entry[0]] = entry[1];
      }
      if (Object.keys(updates).length > 0) {
        setFoundationMap((prev) => ({ ...prev, ...updates }));
      }
    });

    return () => controller.abort();
  }, [foundationMap, teachers]);
  function closeModal() {
    setModalOpen(false);
    setModalTeacher(null);
    if (queryWantsAdd) {
      setQueryWantsAdd(false);
      router.replace("/organization/teachers", { scroll: false });
    }
  }
  async function saved(teacher: OrganizationTeacher, isNew: boolean) {
    closeModal();
    setSuccess(isNew ? `تمت إضافة المعلم «${teacher.name}» بنجاح.` : `تم تحديث بيانات المعلم «${teacher.name}» بنجاح.`);
    if (isNew) {
      setTotalTeachersCount((count) => (count ?? pagination?.total ?? 0) + 1);
      setTeachers((rows) => [teacher, ...rows].slice(0, perPage));
      setPagination((current) => current ? { ...current, total: current.total + 1, current_page: 1 } : current);
      setSearch("");
      setSubmittedSearch("");
      setFilter("all");
      setPage(1);
    } else {
      setTeachers((rows) => rows.map((row) => row.slug === teacher.slug ? teacher : row));
    }
    router.refresh();
  }
  async function openEdit(teacher: OrganizationTeacher) {
    setLoadingTeacherSlug(teacher.slug);
    try {
      const fullTeacher = await getOrganizationTeacher(teacher.slug);
      setModalTeacher(fullTeacher);
      setModalOpen(true);
    } catch (error) {
      toast.error(getOrganizationTeacherError(error, "تعذر تحميل بيانات المعلم للتعديل.").message);
    } finally {
      setLoadingTeacherSlug("");
    }
  }
  async function openTeacherDetails(teacher: OrganizationTeacher) { try { setDetail(await getOrganizationTeacher(teacher.slug)); } catch (error) { toast.error(getOrganizationTeacherError(error, "تعذر تحميل بيانات المعلم.").message); } }
  async function toggleStatus(teacher: OrganizationTeacher) {
    setBusySlug(teacher.slug);
    try {
      const result = await toggleOrganizationTeacherStatus(teacher.slug);
      setTeachers((rows) => rows.map((row) => row.slug === teacher.slug ? { ...row, is_active: result.is_active } : row));
      setConfirmTeacher(null);
      setUncertainStatusSlug("");
      toast.success(result.message);
      await fetchList();
      router.refresh();
    } catch (error) {
      toast.error(getOrganizationTeacherError(error, "تعذر تحديث حالة المعلم.").message);
      try {
        const latestTeacher = await getOrganizationTeacher(teacher.slug);
        setTeachers((rows) => rows.map((row) => row.slug === latestTeacher.slug ? latestTeacher : row));
        setConfirmTeacher(null);
        setUncertainStatusSlug("");
      } catch {
        setUncertainStatusSlug(teacher.slug);
      }
    }
    finally { setBusySlug(""); }
  }
  async function refreshUncertainStatus(teacher: OrganizationTeacher) {
    setBusySlug(teacher.slug);
    try {
      const latestTeacher = await getOrganizationTeacher(teacher.slug);
      setTeachers((rows) => rows.map((row) => row.slug === latestTeacher.slug ? latestTeacher : row));
      setUncertainStatusSlug("");
      setConfirmTeacher(null);
      toast.success("تم تحديث حالة حساب المعلم من الخادم.");
    } catch (error) {
      toast.error(getOrganizationTeacherError(error, "تعذر التحقق من حالة المعلم.").message);
    } finally { setBusySlug(""); }
  }

  const count = totalTeachersCount ?? pagination?.total ?? 0;
  const pageNumbers = useMemo(() => pagination ? Array.from({ length: pagination.last_page }, (_, i) => i + 1) : [], [pagination]);

  return <div className="min-w-0">
    <nav aria-label="مسار التصفح" className="mb-6 mt-2">
      <ol className="inline-flex flex-wrap items-center gap-2 text-sm text-[#53605d]">
        <li><Link href="/organization/dashboard" className="transition hover:text-[#007c70]">لوحة الجهة</Link></li>
        <li aria-hidden="true" className="text-[#81908c]"><ChevronLeft size={14} /></li>
        <li aria-current="page" className="font-medium text-[#53605d]">إدارة المعلمين</li>
      </ol>
    </nav>
    <section className="rounded-3xl border border-primary/15 bg-linear-to-l from-[#0F4C46] to-primary p-5 text-white shadow-[0_18px_42px_rgba(0,128,117,0.18)] sm:p-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h1 className="flex flex-wrap items-center gap-3 text-2xl font-bold text-white sm:text-3xl">إدارة المعلمين <span className="rounded-full bg-white/15 px-3 py-1 text-sm font-semibold text-white backdrop-blur-xs">{count} {count === 1 ? "معلم" : count === 2 ? "معلمان" : "معلمين"}</span></h1><p className="mt-2 text-sm text-white/85">إدارة بيانات المعلمين وحالة حساباتهم والبرامج المسندة إليهم.</p></div><button type="button" onClick={() => { setModalTeacher(null); setModalOpen(true); }} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#0F4C46] shadow-xs transition hover:bg-white/90"><Image src="/user-add-01-white.svg" alt="" width={20} height={20} className="brightness-0" aria-hidden /> إضافة معلم</button></div>
    </section>
    {success ? <div role="status" className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"><Check size={18} />{success}<button onClick={() => setSuccess("")} className="ms-auto" aria-label="إغلاق"><X size={17} /></button></div> : null}
    <section className="mt-5 overflow-hidden rounded-xl border border-[#d7e1de] bg-white">
      <div className="flex flex-col gap-3 border-b border-[#e7eeec] p-4 sm:flex-row sm:items-center sm:justify-between">
        <form className="flex w-full max-w-lg gap-2" onSubmit={(event) => { event.preventDefault(); setPage(1); setSubmittedSearch(search.trim()); }}><label className="relative flex-1"><span className="sr-only">البحث عن معلم</span><Search className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#75817e]" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ابحث بالاسم أو البريد أو الجوال" className={`${inputClass} py-2.5 pr-10`} /></label><button className="rounded-xl border border-[#d4dfdc] px-4 text-sm font-semibold hover:bg-[#f4f8f7]">بحث</button></form>
        <div role="group" aria-label="فلترة حالة الحساب" className="inline-flex shrink-0 items-center gap-1 rounded-2xl border border-[#bdc9c6] bg-[#f0f5f2] p-1.5">{([ ["all", "الكل"], ["active", "نشط"], ["inactive", "موقوف"] ] as const).map(([value, label]) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => { setFilter(value); setPage(1); }} className={`min-w-[68px] rounded-full px-4 py-2 text-sm font-semibold transition ${filter === value ? "bg-[#00655c] text-white" : "text-[#454f4d] hover:bg-white/70"}`}>{label}</button>)}</div>
      </div>
      {loadError ? <div role="alert" className="m-5 flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"><AlertCircle size={19} />{loadError}<button type="button" onClick={() => void fetchList()} className="mr-auto underline">إعادة المحاولة</button></div> : loading ? <div className="flex justify-center py-14"><BookLoader label="جارٍ تحميل المعلمين" /></div> : teachers.length === 0 ? <div className="flex flex-col items-center px-5 py-12 text-center"><Image src="/graduate-male.svg" alt="" width={64} height={64} className="size-16" aria-hidden /><h2 className="mt-4 font-bold">{count === 0 && !submittedSearch && filter === "all" ? "لا يوجد معلمون مسجلون بعد" : "لا توجد نتائج مطابقة"}</h2><p className="mt-2 text-sm text-[#687371]">{count === 0 && !submittedSearch && filter === "all" ? <>أضف أول معلم إلى <strong>{organizationName}</strong> لبدء تأهيله وتمكينه من إضافة الطلاب.</> : "جرّب تغيير كلمات البحث أو حالة الحساب."}</p>{count === 0 && !submittedSearch && filter === "all" ? <button type="button" onClick={() => { setModalTeacher(null); setModalOpen(true); }} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#007c70] px-5 py-3 text-sm font-semibold text-white"><Image src="/user-add-01-white.svg" alt="" width={18} height={18} aria-hidden />إضافة معلم</button> : null}</div> : <div className="max-w-full overflow-x-auto overscroll-x-contain"><table className="w-full min-w-[980px] text-right"><thead className="bg-[#f1f6f5] text-xs text-[#53605d]"><tr><th className="px-5 py-4 font-semibold">اسم المعلم</th><th className="px-4 py-4 font-semibold">البريد الإلكتروني</th><th className="px-4 py-4 font-semibold">رقم الجوال</th><th className="px-4 py-4 font-semibold">حالة الحساب</th><th className="px-4 py-4 font-semibold">حالة التأهيل</th><th className="px-4 py-4 font-semibold">مسار التأسيس</th><th className="px-5 py-4 text-left font-semibold">الإجراءات</th></tr></thead><tbody className="divide-y divide-[#edf2f1] text-sm">{teachers.map((teacher) => { const isStagesExpanded = Boolean(expandedStagesTeachers[teacher.slug]); return <Fragment key={teacher.slug}><tr className="hover:bg-[#fbfdfc]"><td className="px-5 py-4"><button type="button" onClick={() => void openTeacherDetails(teacher)} className="font-semibold hover:text-[#007c70] hover:underline">{teacher.name}</button></td><td dir="ltr" className="px-4 py-4 text-right text-xs">{teacher.email}</td><td dir="ltr" className="px-4 py-4 text-right text-xs">{teacher.full_phone || "—"}</td><td className="px-4 py-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${teacher.is_active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{teacher.is_active ? "نشط" : "موقوف"}</span></td><td className="px-4 py-4"><span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getQualificationStatusClass(teacher.status)}`}>{teacher.status_label || teacher.status || "—"}</span></td><td className="px-4 py-4">{teacher.status !== "accepted" ? <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">مغلق (بانتظار التأهيل)</span> : <button type="button" aria-expanded={isStagesExpanded} onClick={() => setExpandedStagesTeachers((prev) => ({ ...prev, [teacher.slug]: !prev[teacher.slug] }))} className="inline-flex items-center gap-1.5 rounded-lg border border-[#bdc9c6] bg-[#f0f5f2] px-3 py-1.5 text-xs font-semibold text-[#00655c] hover:bg-[#e4efec]"><span>{isStagesExpanded ? "إخفاء المراحل" : "عرض المراحل"}</span><ChevronDown size={14} aria-hidden className={`transition-transform duration-200 ${isStagesExpanded ? "rotate-180" : ""}`} /></button>}</td><td className="px-5 py-4"><div className="flex justify-end gap-2"><button type="button" disabled={loadingTeacherSlug === teacher.slug} onClick={() => void openEdit(teacher)} className="rounded-xl border border-[#bdc9c6] bg-[#f0f5f2] px-4 py-2 text-xs font-semibold text-[#00655c] hover:bg-[#e4efec] disabled:opacity-50">{loadingTeacherSlug === teacher.slug ? "جارٍ التحميل…" : "تعديل"}</button><button type="button" disabled={busySlug === teacher.slug} onClick={() => setConfirmTeacher(teacher)} className={`rounded-xl border px-4 py-2 text-xs font-semibold disabled:opacity-50 ${teacher.is_active ? "border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100" : "border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"}`}>{busySlug === teacher.slug ? "جارٍ التحديث…" : teacher.is_active ? "إيقاف" : "تفعيل"}</button></div></td></tr>{isStagesExpanded ? <tr className="bg-[#f7faf9]"><td colSpan={7} className="px-5 py-4"><TeacherFoundationStagesContent teacherSlug={teacher.slug} showSummary={false} /></td></tr> : null}</Fragment>; })}</tbody></table></div>}
      {!loading && !loadError && teachers.length > 0 ? <footer className="flex flex-col items-center justify-between gap-3 border-t border-[#e7eeec] px-5 py-4 text-xs text-[#687371] sm:flex-row"><span>عرض {pagination?.from ?? 0}–{pagination?.to ?? 0} من {count} معلم</span><nav aria-label="صفحات المعلمين" className="flex items-center gap-1"><button type="button" disabled={page <= 1} onClick={() => setPage((current) => current - 1)} className="rounded-lg border p-2 disabled:opacity-40"><ChevronRight size={16} /></button>{pageNumbers.map((number) => <button key={number} type="button" onClick={() => setPage(number)} aria-current={page === number ? "page" : undefined} className={`size-9 rounded-lg text-sm ${page === number ? "bg-[#007c70] text-white" : "hover:bg-[#eef4f2]"}`}>{number}</button>)}<button type="button" disabled={page >= (pagination?.last_page ?? 1)} onClick={() => setPage((current) => current + 1)} className="rounded-lg border p-2 disabled:opacity-40"><ChevronLeft size={16} /></button></nav></footer> : null}
    </section>
    {modalOpen || queryWantsAdd ? <TeacherModal key={modalTeacher?.slug ?? "new"} teacher={modalTeacher} courses={courses} coursesLoading={coursesLoading} coursesError={coursesError} onRetryCourses={() => void loadCourses()} onClose={closeModal} onSaved={saved} /> : null}
    {confirmTeacher ? <ConfirmStatusModal teacher={confirmTeacher} isActive={confirmTeacher.is_active} busy={busySlug === confirmTeacher.slug} uncertain={uncertainStatusSlug === confirmTeacher.slug} onClose={() => setConfirmTeacher(null)} onConfirm={() => void toggleStatus(confirmTeacher)} onRefresh={() => void refreshUncertainStatus(confirmTeacher)} /> : null}
    {detail ? <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#10201d]/55 p-3 backdrop-blur-[3px] sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) setDetail(null); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="teacher-details-title" className="w-full max-w-xl overflow-hidden rounded-3xl border border-[#d8e5e1] bg-white shadow-[0_24px_80px_rgba(10,42,37,0.24)]">
        <header className="flex items-start justify-between border-b border-[#e8efed] bg-gradient-to-l from-[#f0f8f6] via-white to-white px-5 py-5 sm:px-7">
          <div className="flex min-w-0 items-center gap-4">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[#d9f1ed] text-xl font-bold text-[#007c70]">{detail.name.trim().charAt(0) || "م"}</span>
            <div className="min-w-0"><p className="text-xs font-semibold text-[#007c70]">إدارة المعلمين</p><h2 id="teacher-details-title" className="mt-1 truncate text-xl font-bold text-[#17211f]">{detail.name}</h2><div className="mt-2 flex flex-wrap gap-2"><span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${detail.is_active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{detail.is_active ? "حساب نشط" : "حساب موقوف"}</span><span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getQualificationStatusClass(detail.status)}`}>التأهيل: {detail.status_label || detail.status || "—"}</span>{detail.status !== "accepted" ? <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">التأسيس: مغلق</span> : (detail.foundation ?? foundationMap[detail.slug]) ? (() => { const f = (detail.foundation ?? foundationMap[detail.slug])!; return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getFoundationStatusClass(f.status, f.is_fully_activated)}`}>التأسيس: {f.status_label} ({f.progress_percentage}%)</span>; })() : null}</div></div>
          </div>
          <button type="button" onClick={() => setDetail(null)} aria-label="إغلاق" className="flex size-9 shrink-0 items-center justify-center rounded-full text-[#687371] transition hover:bg-[#e8f1ee] hover:text-[#00655c]"><X size={18} aria-hidden /></button>
        </header>
        <div className="space-y-5 p-5 sm:p-7">
          <dl className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#e3ece9] bg-[#fbfdfc] p-4"><dt className="flex items-center gap-2 text-xs font-medium text-[#687371]"><Mail size={15} className="text-[#008579]" aria-hidden />البريد الإلكتروني</dt><dd dir="ltr" className="mt-2 break-all text-left text-sm font-semibold text-[#25312e]">{detail.email}</dd></div>
            <div className="rounded-2xl border border-[#e3ece9] bg-[#fbfdfc] p-4"><dt className="flex items-center gap-2 text-xs font-medium text-[#687371]"><Phone size={15} className="text-[#008579]" aria-hidden />رقم الجوال</dt><dd dir="ltr" className="mt-2 text-left text-sm font-semibold text-[#25312e]">{detail.full_phone || "—"}</dd></div>
          </dl>
          <section className="rounded-2xl border border-[#e3ece9] p-4 sm:p-5"><div className="flex items-center justify-between gap-3"><h3 className="flex items-center gap-2 text-sm font-bold text-[#25312e]"><BookOpen size={17} className="text-[#008579]" aria-hidden />البرامج المسندة</h3><span className="rounded-full bg-[#e8f4f1] px-2.5 py-1 text-xs font-semibold text-[#006b62]">{detail.courses.length}</span></div>{detail.courses.length ? <ul className="mt-3 flex flex-wrap gap-2">{detail.courses.map((course) => <li key={course.slug} className="rounded-xl bg-[#f1f7f5] px-3 py-2 text-sm font-medium text-[#35423f]">{course.title}</li>)}</ul> : <p className="mt-3 text-sm text-[#7b8783]">لا توجد برامج مسندة</p>}</section>
          <section className="flex items-center justify-between gap-3 rounded-2xl bg-[#f0f7f5] p-4"><div><h3 className="text-sm font-bold text-[#25312e]">الطلاب</h3><p className="mt-1 text-xs text-[#687371]">عدد الطلاب المسجلين مع المعلم</p></div><span className="flex min-w-12 items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2 text-lg font-bold text-[#006b62]"><UsersRound size={17} aria-hidden />{detail.students_count}</span></section>
        </div>
        <footer className="flex justify-end border-t border-[#e8efed] bg-[#fbfdfc] px-5 py-4 sm:px-7"><button type="button" onClick={() => setDetail(null)} className="min-h-10 rounded-xl border border-[#cbd9d5] bg-white px-5 text-sm font-semibold text-[#00655c] transition hover:bg-[#f0f7f5]">إغلاق</button></footer>
      </section>
    </div> : null}
  </div>;
}
