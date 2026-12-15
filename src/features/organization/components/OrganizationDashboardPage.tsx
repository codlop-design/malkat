"use client";

import {
  Activity,
  ArrowLeft,
  BookOpen,
  ClipboardCheck,
  GraduationCap,
  Users,
  UsersRound,
  UserRoundPlus,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";

import {
  getOrganizationDashboard,
  getOrganizationDashboardError,
} from "@/src/features/organization/api/getOrganizationDashboard";
import type { OrganizationDashboardSummary } from "@/src/features/organization/types";
import OrganizationStatCard from "./OrganizationStatCard";

type LoadState =
  | { status: "loading" }
  | { status: "success"; data: OrganizationDashboardSummary }
  | {
      status: "error";
      kind: "unauthorized" | "forbidden" | "error";
      message: string;
    };

const quickActions = [
  {
    title: "إضافة معلم",
    action: "teacher",
  },
  {
    title: "إضافة طالب",
    action: "student",
  },
  {
    title: "التسليمات",
    action: "corrections",
  },
    {
      title: "شهادات الطلاب",
      action: "certificates",
    },
] as const;

function DashboardSkeleton() {
  return (
    <div className="container max-w-[1440px] !px-5 py-8 lg:!px-14 xl:!px-20" aria-busy="true" aria-label="جارٍ تحميل لوحة الجهة">
      <div className="h-32 animate-pulse rounded-xl border border-[#d7e1de] bg-white" />
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-[118px] animate-pulse rounded-xl border border-[#d7e1de] bg-white" />
        ))}
      </div>
      <div className="mt-8 h-7 w-40 animate-pulse rounded bg-[#e7efec]" />
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="h-[76px] animate-pulse rounded-xl border border-[#d7e1de] bg-white" />
        ))}
      </div>
    </div>
  );
}

function DashboardError({ state, onRetry }: { state: Extract<LoadState, { status: "error" }>; onRetry: () => void }) {
  return (
    <section className="container max-w-[1440px] !px-5 py-12 lg:!px-14 xl:!px-20" dir="rtl" role="alert">
      <div className="mx-auto flex max-w-2xl flex-col items-center rounded-2xl border border-[#d7e1de] bg-white px-6 py-12 text-center shadow-sm">
        <span className="flex size-14 items-center justify-center rounded-full bg-[#e3f1ee] text-[#006b62]">
          {state.kind === "forbidden" ? <UsersRound aria-hidden /> : <Activity aria-hidden />}
        </span>
        <h1 className="mt-5 text-xl font-bold text-[#181d1c]">
          {state.kind === "forbidden" ? "لا يمكن الوصول إلى لوحة الجهة" : "تعذر تحميل لوحة الجهة"}
        </h1>
        <p className="mt-2 text-sm leading-7 text-[#586260]">{state.message}</p>
        {state.kind === "unauthorized" ? (
          <Link href="/login?redirect=%2Forganization%2Fdashboard" className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#006b62] px-5 font-semibold text-white transition hover:bg-[#00574f]">
            تسجيل الدخول
          </Link>
        ) : state.kind === "error" ? (
          <button type="button" onClick={onRetry} className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#006b62] px-5 font-semibold text-white transition hover:bg-[#00574f]">
            إعادة المحاولة
          </button>
        ) : null}
      </div>
    </section>
  );
}

function OrganizationDashboardStats({ data }: { data: OrganizationDashboardSummary }) {
  return (
    <section aria-label="إحصائيات الجهة" className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <OrganizationStatCard title="البرامج المسجلة لدى الجهة" icon={BookOpen}>
        {data.courses.length ? (
          <div className="space-y-2">
            {data.courses.map((course) => (
              <p key={course.slug} className="break-words font-semibold leading-6">{course.title}</p>
            ))}
            {data.courses.length > 1 ? (
              <p className="text-xs text-[#687371]">{data.courses.length} برامج مسجلة</p>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-[#687371]">لا توجد برامج مسجلة حاليًا</p>
        )}
      </OrganizationStatCard>

      <OrganizationStatCard title="عدد المعلمين" icon={UsersRound}>
        <p className="text-lg font-semibold">{data.teachers_count} معلم</p>
      </OrganizationStatCard>

      <OrganizationStatCard title="عدد الطلاب" icon={Users}>
        <p className="text-lg font-semibold">{data.students_count} طالب</p>
      </OrganizationStatCard>

      <OrganizationStatCard title="نسبة الإنجاز العامة" icon={Activity}>
        <p className="mb-2 text-sm font-semibold text-[#006b62]">{data.overall_progress_percentage}%</p>
        <div
          className="h-2 overflow-hidden rounded-full bg-[#e1e7e4]"
          role="progressbar"
          aria-label="نسبة الإنجاز العامة"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={data.overall_progress_percentage}
        >
          <div className="h-full rounded-full bg-[#007c70] transition-[width]" style={{ width: `${data.overall_progress_percentage}%` }} />
        </div>
      </OrganizationStatCard>
    </section>
  );
}

function OrganizationWelcomeBanner({ hasTeachers, organizationName }: { hasTeachers: boolean; organizationName: string }) {
  return (
    <section className="mt-6 flex flex-col items-start justify-between gap-5 rounded-xl border border-[#d7e1de] bg-white px-5 py-5 sm:flex-row sm:items-center sm:px-6 sm:py-6" dir="rtl">
      <div className="min-w-0">
        <span className="inline-flex rounded-full bg-[#dcefed] px-3 py-1 text-xs font-medium text-[#006b62]">
          {hasTeachers ? "بوابة الجهة" : "حساب الجهة"}
        </span>
        <h1 className="mt-3 break-words text-xl font-bold text-[#181d1c] sm:text-2xl">
          أهلًا بكم، {organizationName}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[#586260]">
          تابعوا أداء المعلمين والطلاب ونسبة الإنجاز العامة في البرامج المسجلة من مكان واحد.
        </p>
      </div>
      {hasTeachers ? (
        <ShortcutAction action="teacher" className="shrink-0" label="إضافة معلم" icon />
      ) : null}
    </section>
  );
}

function ShortcutAction({
  action,
  className = "",
  label,
  icon = false,
  count,
}: {
  action: "teacher" | "student" | "corrections" | "certificates";
  className?: string;
  label: string;
  icon?: boolean;
  count?: number;
}) {
  const content = (
    <>
      {!icon ? <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#dcefed] text-[#25302e]">
        {action === "teacher" ? <UserRoundPlus size={20} strokeWidth={1.7} aria-hidden /> : null}
        {action === "student" ? <UsersRound size={20} strokeWidth={1.7} aria-hidden /> : null}
        {action === "corrections" ? <ClipboardCheck size={20} strokeWidth={1.7} aria-hidden /> : null}
        {action === "certificates" ? <GraduationCap size={20} strokeWidth={1.7} aria-hidden /> : null}
      </span> : null}
      <span className="min-w-0 flex-1">
        <span className={`flex flex-wrap items-center gap-2 font-semibold ${icon ? "text-white" : "text-[#181d1c]"}`}>
          {label}
          {typeof count === "number" && count > 0 ? (
            <span className="rounded-full bg-[#fff1d5] px-2 py-0.5 text-[11px] font-medium text-[#795a10]">{count} بانتظار المراجعة</span>
          ) : null}
        </span>
        {!icon ? (
          <span className="mt-1 block text-xs leading-5 text-[#687371]">
            {action === "teacher" ? "إضافة معلم جديد وإسناد المساق له" : null}
            {action === "student" ? "تسجيل طلاب جدد وتوزيعهم على المعلمين" : null}
            {action === "corrections" ? "متابعة التسليمات واعتماد إنجاز المراحل" : null}
            {action === "certificates" ? "متابعة الشهادات الصادرة للطلاب" : null}
          </span>
        ) : null}
      </span>
      {icon ? <Image src="/user-add-01-white.svg" alt="" width={22} height={22} className="size-[22px] shrink-0" aria-hidden /> : null}
      {!icon ? <ArrowLeft className="size-4 shrink-0 text-[#53605d] transition-transform group-hover:-translate-x-1" aria-hidden /> : null}
    </>
  );

  const actionClassName = `group flex items-center gap-3 rounded-xl border px-4 py-3 text-right transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007c70] ${icon ? "min-h-11 w-auto border-[#00655c] bg-[#00655c] text-white hover:bg-[#00574f]" : "min-h-[72px] w-full border-[#d2ddda] bg-white hover:border-[#99c4bd] hover:shadow-sm"} ${className}`;

  if (action === "teacher") {
    return (
      <Link href="/organization/teachers?action=add" className={actionClassName}>
        {content}
      </Link>
    );
  }

  if (action === "student") {
    return (
      <Link href="/organization/students?action=add" className={actionClassName}>
        {content}
      </Link>
    );
  }

  if (action === "certificates") {
    return (
      <Link href="/organization/certificates" className={actionClassName}>
        {content}
      </Link>
    );
  }

  return (
    <Link href="/organization/corrections" className={actionClassName}>
      {content}
    </Link>
  );
}

function OrganizationQuickShortcuts({ pendingCorrections }: { pendingCorrections: number }) {
  return (
    <section className="mt-7" dir="rtl">
      <h2 className="text-lg font-semibold text-[#181d1c]">اختصارات سريعة</h2>
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {quickActions.map((item) => (
          <ShortcutAction
            key={item.action}
            action={item.action}
            label={item.title}
            count={item.action === "corrections" ? pendingCorrections : undefined}
          />
        ))}
      </div>
    </section>
  );
}

function OrganizationEmptyState() {
  return (
    <section className="mt-7" dir="rtl">
      <h2 className="text-lg font-semibold text-[#181d1c]">اختصارات سريعة</h2>
      <div className="mt-4 flex flex-col items-center rounded-xl border border-[#d2ddda] bg-white px-5 py-6 text-center sm:px-8 sm:py-7">
        <span className="flex size-14 items-center justify-center rounded-full bg-[#dcefed] text-[#25302e]">
          <GraduationCap size={28} strokeWidth={1.6} aria-hidden />
        </span>
        <h3 className="mt-3 text-lg font-semibold text-[#181d1c]">لا يوجد معلمون مسجلون بعد</h3>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#586260]">
          أضف أول معلم في جهتك ليبدأ مسار التأهيل ويتمكن من إضافة طلابه ومتابعة تقدمهم.
        </p>
        <ShortcutAction
          action="teacher"
          label="أضف أول معلم"
          className="mt-3 border-transparent px-5 text-white hover:border-transparent hover:shadow-none"
          icon
        />
      </div>
    </section>
  );
}

export default function OrganizationDashboardPage({ organizationName }: { organizationName: string }) {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    let active = true;

    void getOrganizationDashboard()
      .then((response) => {
        if (active) setState({ status: "success", data: response.data });
      })
      .catch((error: unknown) => {
        if (!active) return;
        const result = getOrganizationDashboardError(error);
        setState({ status: "error", ...result });
      });

    return () => {
      active = false;
    };
  }, [retryToken]);

  const retry = () => {
    setState({ status: "loading" });
    setRetryToken((token) => token + 1);
  };

  if (state.status === "loading") return <DashboardSkeleton />;
  if (state.status === "error") {
    return <DashboardError state={state} onRetry={retry} />;
  }

  const hasTeachers = state.data.teachers_count > 0;

  return (
    <div className="container max-w-[1440px] !px-5 py-7 sm:py-8 lg:!px-14 xl:!px-20" dir="rtl">
      <OrganizationWelcomeBanner hasTeachers={hasTeachers} organizationName={organizationName} />
      <OrganizationDashboardStats data={state.data} />
      {hasTeachers ? (
        <OrganizationQuickShortcuts pendingCorrections={state.data.pending_corrections_count} />
      ) : (
        <OrganizationEmptyState />
      )}
    </div>
  );
}
