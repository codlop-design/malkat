import Image from "next/image";

import type { StudentProgram } from "@/src/features/student/types/program";

type ProgramCardProps = {
  program: StudentProgram;
};

export default function ProgramCard({ program }: ProgramCardProps) {
  return (
    <article className="overflow-hidden rounded-2xl border border-[#bdc9c6] bg-white p-px shadow-[0_1px_2px_0_rgba(0,0,0,0.05)]">
      <div className="relative h-48 overflow-hidden">
        <Image
          src={program.image || "/student/program-cover.png"}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 305px"
          className="object-cover"
        />
        <span
          className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[#d3f7e8] px-3 py-1 text-sm font-semibold text-[#044d36]"
        >
          <span aria-hidden="true" className="size-1.5 rounded-full bg-[#0f7b58]" />
          شغال
        </span>
      </div>

      <div className="flex flex-col gap-4 p-3">
        <div className="flex flex-col gap-1.5 text-right">
          <h2 className="truncate text-lg font-semibold text-[#181d1c]">
            {program.title}
          </h2>
          <p className="text-[13px] text-[#3e4947]">
            {program.currentStage ?? `المرحلة ${program.currentStageNumber}`} من {program.totalStages}
          </p>
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between text-sm font-semibold">
            <span className="text-[#00655c]">{program.progressPercentage}%</span>
            <span className="text-[#3e4947]">نسبة التقدم</span>
          </div>
          <div
            className="h-2.5 overflow-hidden rounded-full bg-[#eaefed]"
            role="img"
            aria-label={`نسبة التقدم ${program.progressPercentage}%`}
          >
            <div
              className="h-full rounded-full bg-[#00655c]"
              style={{ width: `${program.progressPercentage}%` }}
            />
          </div>
        </div>

        <div
          aria-hidden="true"
          className="flex h-10 items-center justify-center rounded-lg bg-[#00655c] px-4 py-2.5 text-sm font-semibold text-white"
        >
          كمل التعلم
        </div>
      </div>
    </article>
  );
}
