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
import { useEffect, useState } from "react";

import {
  getOrganizationDashboard,
  getOrganizationDashboardError,
} from "@/src/features/organization/api/getOrganizationDashboard";
import type { OrganizationDashboardSummary } from "@/src/features/organization/types";
import { productDetailHref } from "@/src/features/products/types";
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
    <div className="min-w-0" aria-busy="true" aria-label="جارٍ تحميل لوحة الجهة">
      <div className="h-32 animate-pulse rounded-xl border border-[#d7e1de] bg-white" />
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-[118px] animate-pulse rounded-xl border border-[#d7e1de] bg-white" />
        ))}
      </div>
      <div className="mt-8 h-7 w-40 animate-pulse rounded bg-[#e7efec]" />
      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-[76px] animate-pulse rounded-xl border border-[#d7e1de] bg-white" />
        ))}
      </div>
    </div>
  );
}

function DashboardError({ state, onRetry }: { state: Extract<LoadState, { status: "error" }>; onRetry: () => void }) {
  return (
    <section className="min-w-0" role="alert">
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
    <section aria-label="إحصائيات الجهة" className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <OrganizationStatCard title="البرامج المسجلة لدى الجهة" icon={BookOpen} iconBadgeClassName="size-10 rounded-2xl bg-sky-50 text-sky-600">
        {data.courses.length ? (
          <div className="space-y-2">
            {data.courses.map((course) => (
              <Link
                key={course.slug}
                href={productDetailHref("courses", course.slug)}
                className="inline-flex items-center gap-1.5 break-words font-semibold leading-6 text-[#171717] transition hover:text-primary hover:underline"
              >
                <span>{course.title}</span>
                <ArrowLeft className="size-3.5 shrink-0" aria-hidden />
              </Link>
            ))}
            {data.courses.length > 1 ? (
              <p className="text-xs text-[#687371]">{data.courses.length} برامج مسجلة</p>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-[#687371]">لا توجد برامج مسجلة حاليًا</p>
        )}
      </OrganizationStatCard>

      <OrganizationStatCard title="عدد المعلمين" icon={UsersRound} iconBadgeClassName="size-10 rounded-2xl bg-amber-50 text-amber-600">
        <p className="text-xl font-bold">{data.teachers_count} معلم</p>
      </OrganizationStatCard>

      <OrganizationStatCard title="عدد الطلاب" icon={Users} iconBadgeClassName="size-10 rounded-2xl bg-[#E8F6F4] text-primary">
        <p className="text-xl font-bold">{data.students_count} طالب</p>
      </OrganizationStatCard>

      <OrganizationStatCard title="نسبة الإنجاز العامة" icon={Activity} iconBadgeClassName="size-10 rounded-2xl bg-emerald-50 text-emerald-600">
        <p className="mb-3 text-xl font-bold"><bdi dir="ltr">{data.overall_progress_percentage}%</bdi></p>
        <div
          className="flex h-2 overflow-hidden rounded-full bg-[#e1e7e4]"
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
    <section className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-primary/15 bg-linear-to-l from-[#0F4C46] to-primary p-6 text-white shadow-[0_18px_42px_rgba(0,128,117,0.18)] sm:flex-row sm:items-center sm:p-7">
      <div className="min-w-0">
        <p className="text-xs font-semibold text-white/90">مرحبًا بك في بوابة الجهة</p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
          أهلًا، <bdi>{organizationName}</bdi>
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-white/90">
          تابعوا أداء المعلمين والطلاب ونسبة الإنجاز العامة في البرامج المسجلة من مكان واحد.
        </p>
      </div>
      {hasTeachers ? (
        <Link href="/organization/teachers?action=add" className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#0F4C46] transition hover:bg-white/90">
          <UserRoundPlus className="size-5" aria-hidden />
          إضافة معلم
        </Link>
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
      {!icon ? <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#E8F6F4] text-primary">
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
      {icon ? <UserRoundPlus className="size-5 shrink-0" aria-hidden /> : null}
      {!icon ? <ArrowLeft className="size-4 shrink-0 text-[#53605d] transition-transform group-hover:-translate-x-1" aria-hidden /> : null}
    </>
  );

  const actionClassName = `group flex items-center gap-3 border px-4 py-3 text-start transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007c70] ${icon ? "min-h-11 w-auto rounded-xl border-[#00655c] bg-[#00655c] text-white hover:bg-[#00574f]" : "min-h-20 w-full rounded-2xl border-[#dcefed] bg-white shadow-xs hover:border-[#99c4bd] hover:shadow-sm"} ${className}`;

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
    <section className="mt-7">
      <h2 className="text-lg font-semibold text-[#181d1c]">اختصارات سريعة</h2>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4">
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
    <section className="mt-7">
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
    <div className="min-w-0">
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
