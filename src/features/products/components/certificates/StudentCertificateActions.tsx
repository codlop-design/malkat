"use client";

import Image from "next/image";
import { toast } from "sonner";

import ShareButton from "@/src/components/ShareButton";
import type { CourseCertificate } from "@/src/features/products/data/courseStages";
import { openCourseCertificatePrintWindow } from "@/src/features/products/lib/courseCertificateDocument";

type Props = {
  slug: string;
  certificate: CourseCertificate;
};

export default function StudentCertificateActions({ slug, certificate }: Props) {
  function downloadCertificate() {
    const opened = openCourseCertificatePrintWindow(certificate);

    if (!opened) {
      toast.error("اسمحي بفتح نافذة الطباعة لتنزيل الشهادة");
      return;
    }

    toast.info("من نافذة الطباعة اختاري «حفظ كملف PDF» لتنزيل الشهادة");
  }

  return (
    <div className="flex flex-wrap items-center gap-2" dir="ltr">
      <ShareButton
        url={`/student/certificates/${encodeURIComponent(slug)}`}
        title={`شهادة إتمام ${certificate.courseName} باسم ${certificate.userName}`}
        label="مشاركة الشهادة"
        className="size-12 shrink-0 rounded-full border border-[#d9e5e4] bg-white p-0 text-[#008075] transition-colors hover:bg-[#f6faf8]"
      />
      <button
        type="button"
        onClick={downloadCertificate}
        className="inline-flex h-[46px] w-40 shrink-0 flex-nowrap items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#00655c] px-4 text-[15px] font-semibold text-white transition-colors hover:bg-[#00564f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00655c]"
      >
        <span>تحميل الشهادة</span>
        <Image src="/certificates/figma/download.svg" alt="" width={18} height={18} />
      </button>
    </div>
  );
}
