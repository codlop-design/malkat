import ProgramCard from "@/src/features/student/components/ProgramCard";
import PageHeader from "@/src/components/PageHeader";
import type { StudentProgram } from "@/src/features/student/types/program";

const filters = ["الكل", "شغال", "منتهي", "مؤرشف"];

type StudentProgramsPageProps = {
  programs: StudentProgram[];
  hasLoadError?: boolean;
};

export default function StudentProgramsPage({
  programs,
  hasLoadError = false,
}: StudentProgramsPageProps) {
  return (
    <>
      <PageHeader
        title="برامجي"
        breadcrumbs={[
          { label: "الرئيسية", href: "/" },
          { label: "برامجي" },
        ]}
      />

      <section className="min-h-[calc(100vh-19rem)] bg-[#fafafa]">
        <div className="container pt-10 pb-6 md:pt-12 md:pb-8">
          <div
            aria-label="تصفية البرامج حسب الحالة"
            className="mb-6 flex flex-wrap justify-start gap-2"
          >
            {filters.map((filter, index) => (
              <span
                key={filter}
                aria-current={index === 0 ? "true" : undefined}
                className={`inline-flex h-10 min-w-[118px] items-center justify-center rounded-xl border px-4 text-sm font-semibold ${
                  index === 0
                    ? "border-[#00655c] bg-[#00655c] text-white shadow-sm"
                    : "border-[#bdc9c6] bg-white text-[#3e4947] transition-colors hover:border-[#00655c] hover:text-[#00655c]"
                }`}
              >
                {filter}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {programs.map((program) => (
              <ProgramCard key={program.slug} program={program} />
            ))}
          </div>

          {programs.length === 0 ? (
            <div className="flex min-h-[154px] flex-col items-center justify-center rounded-2xl border border-[#bdc9c6] bg-white px-6 py-10 text-center shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <h2 className="text-lg font-semibold text-[#181d1c]">
                {hasLoadError ? "تعذر تحميل برامجك" : "لا توجد برامج مسجل بها حاليًا"}
              </h2>
              <p className="mt-2 text-sm text-[#3e4947]">
                {hasLoadError
                  ? "حاول تحديث الصفحة بعد قليل."
                  : "ستظهر البرامج المسجل بها هنا."}
              </p>
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
