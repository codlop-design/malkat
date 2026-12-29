"use client";

import { Award, BookOpen, CheckCircle2, LockKeyhole } from "lucide-react";
import { useState } from "react";

import { useSettings } from "@/src/features/settings/components/SettingsProvider";
import TeacherFoundationView from "@/src/features/teacher/components/TeacherFoundationView";
import TeacherQualificationView from "@/src/features/teacher/components/TeacherQualificationView";
import type {
  TeacherFoundationData,
  TeacherQualificationData,
} from "@/src/features/teacher/types";
import { cn } from "@/src/lib/utils";

type TeacherQualificationStepperProps = {
  initialStep: 1 | 2;
  qualification: TeacherQualificationData | null;
  foundation: {
    status: "ok" | "locked" | "error";
    data: TeacherFoundationData | null;
    message?: string;
  };
  foundationTitle?: string | null;
};

export default function TeacherQualificationStepper({
  initialStep,
  qualification,
  foundation,
  foundationTitle,
}: TeacherQualificationStepperProps) {
  const [activeStep, setActiveStep] = useState<1 | 2>(initialStep);
  const settings = useSettings();
  const foundationLabel =
    foundationTitle?.trim() ||
    settings?.teacher_foundation_title?.trim() ||
    "مسار التأسيس للبرنامج";

  const step1Accepted =
    qualification?.status === "accepted" ||
    qualification?.status === "approved";
  const step2Locked = foundation.status === "locked";
  const step2Done = Boolean(foundation.data?.is_fully_activated);

  return (
    <div className="flex flex-col gap-6" dir="rtl">
      <div className="grid grid-cols-1 gap-3 rounded-3xl border border-[#D8E7E4] bg-white p-3 shadow-xs sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setActiveStep(1)}
          className={cn(
            "flex items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-right transition",
            activeStep === 1
              ? "border-[#0F4C46] bg-[#eef7f6] text-[#0F4C46]"
              : "border-transparent bg-[#f7faf9] text-[#53605d] hover:bg-[#eff5f3]",
          )}
        >
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold",
                step1Accepted
                  ? "bg-emerald-100 text-emerald-700"
                  : activeStep === 1
                    ? "bg-[#0F4C46] text-white"
                    : "bg-white text-[#53605d]",
              )}
            >
              {step1Accepted ? (
                <CheckCircle2 className="size-5" aria-hidden />
              ) : (
                "1"
              )}
            </span>
            <div>
              <p className="text-xs font-semibold text-[#69726f]">
                الخطوة الأولى
              </p>
              <p className="text-sm font-bold text-[#17211f]">
                بيانات ومتطلبات التأهيل
              </p>
            </div>
          </div>
          <Award className="size-5 shrink-0 opacity-70" aria-hidden />
        </button>

        <button
          type="button"
          onClick={() => setActiveStep(2)}
          className={cn(
            "flex items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-right transition",
            activeStep === 2
              ? "border-[#0F4C46] bg-[#eef7f6] text-[#0F4C46]"
              : "border-transparent bg-[#f7faf9] text-[#53605d] hover:bg-[#eff5f3]",
          )}
        >
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold",
                step2Done
                  ? "bg-emerald-100 text-emerald-700"
                  : step2Locked
                    ? "bg-[#e7ecea] text-[#7a8683]"
                    : activeStep === 2
                      ? "bg-[#0F4C46] text-white"
                      : "bg-white text-[#53605d]",
              )}
            >
              {step2Done ? (
                <CheckCircle2 className="size-5" aria-hidden />
              ) : step2Locked ? (
                <LockKeyhole className="size-4" aria-hidden />
              ) : (
                "2"
              )}
            </span>
            <div>
              <p className="text-xs font-semibold text-[#69726f]">
                الخطوة الثانية
              </p>
              <p className="text-sm font-bold text-[#17211f]">
                {foundationLabel}
              </p>
            </div>
          </div>
          <BookOpen className="size-5 shrink-0 opacity-70" aria-hidden />
        </button>
      </div>

      {activeStep === 1 ? (
        <TeacherQualificationView
          initialData={qualification}
          isFoundationCompleted={step2Done}
          onGoToStep2={() => setActiveStep(2)}
        />
      ) : (
        <TeacherFoundationView
          status={foundation.status}
          data={foundation.data}
          message={foundation.message}
          onGoToStep1={() => setActiveStep(1)}
        />
      )}
    </div>
  );
}
