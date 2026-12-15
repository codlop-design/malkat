import type { CourseCertificate } from "@/src/features/products/data/courseStages";

export function formatCertificateCourseName(name: string): string {
  return name.replace(/^برنامج\s+/u, "").trim() || name;
}

export function buildCertificateStyles(): string {
  return `
    .course-certificate-preview { width: 100%; color: #181d1c; font-family: "Baloo Bhaijaan 2", Arial, Tahoma, sans-serif; }
    .certificate-frame { width: 100%; padding: clamp(12px, 2.3vw, 24px); border: 1.5px solid #ffbd19; border-radius: 20px; background: #fff; }
    .certificate-inner { min-height: clamp(380px, 45vw, 430px); display: flex; flex-direction: column; align-items: center; padding: clamp(20px, 3.4vw, 34px) 7%; border: 1.5px solid #a8d3ce; border-radius: 14px; background: #f5faf8; text-align: center; }
    .certificate-medal { width: 46px; height: 46px; display: grid; place-items: center; flex-shrink: 0; border-radius: 50%; background: #006b62; }
    .certificate-medal img { width: 25px; height: 25px; object-fit: contain; }
    .certificate-brand { margin-top: 5px; color: #006b62; font-size: clamp(14px, 1.5vw, 17px); font-weight: 700; line-height: 1.6; }
    .certificate-subtitle { margin-top: 2px; color: #806500; font-size: clamp(12px, 1.25vw, 14px); font-weight: 700; line-height: 1.5; }
    .certificate-divider { width: 68px; height: 3px; margin: 15px 0; border-radius: 99px; background: #ffcf43; }
    .certificate-copy { margin: 0; color: #53605d; font-size: clamp(12px, 1.2vw, 14px); line-height: 1.7; }
    .certificate-recipient { max-width: 100%; margin: 4px 0 0; overflow-wrap: anywhere; color: #006b62; font-size: clamp(22px, 2.5vw, 30px); font-weight: 700; line-height: 1.45; }
    .certificate-completion { margin-top: 4px; }
    .certificate-course { max-width: 100%; margin: 4px 0 0; overflow-wrap: anywhere; color: #181d1c; font-size: clamp(15px, 1.6vw, 19px); font-weight: 700; line-height: 1.6; }
    .certificate-result { margin: 3px 0 0; color: #53605d; font-size: clamp(11px, 1vw, 13px); line-height: 1.6; }
    .certificate-meta { width: min(100%, 480px); display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 12px; margin-top: auto; padding-top: 16px; }
    .certificate-meta-item { display: grid; gap: 4px; color: #181d1c; font-size: 10px; line-height: 1.5; }
    .certificate-meta-label { color: #53605d; font-size: 10px; }
    .certificate-seal { min-width: 122px; min-height: 34px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 0 12px; border-radius: 9px; background: #ffcf43; color: #181d1c; font-size: 11px; font-weight: 700; }
    .certificate-seal img { width: 12px; height: 12px; object-fit: contain; }
    @media (max-width: 520px) { .certificate-inner { min-height: 430px; padding-inline: 12px; } .certificate-meta { gap: 6px; } .certificate-seal { min-width: 96px; padding-inline: 7px; font-size: 10px; } .certificate-meta-item { font-size: 9px; } }
  `;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function decorSvg(): string {
  return `
    <svg class="decor decor-orange" viewBox="0 0 200 260" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M20 220C60 120 120 40 180 20C150 90 130 180 110 250C70 240 40 235 20 220Z" fill="#F0782E"/>
      <path d="M0 260C30 180 70 110 120 70C90 130 70 200 55 260H0Z" fill="#E85D24"/>
    </svg>
    <svg class="decor decor-teal" viewBox="0 0 180 220" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M10 210C50 150 90 80 150 30C130 90 120 160 115 220C70 215 35 212 10 210Z" fill="#008075"/>
      <path d="M40 220C70 170 100 120 160 80C130 130 110 180 100 220H40Z" fill="#00A896"/>
    </svg>
    <svg class="decor decor-gold" viewBox="0 0 60 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M30 0C10 40 5 90 15 130C22 160 35 175 45 180C35 150 28 110 30 70C32 40 35 15 30 0Z" fill="#C9A227"/>
      <path d="M20 20C15 60 18 100 28 140" stroke="#D4AF37" stroke-width="2" stroke-linecap="round"/>
    </svg>
  `;
}

function partnerIconSvg(): string {
  return `
    <svg class="partner-icon" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M24 4C14 12 8 22 8 32C8 38 12 42 18 42C20 34 22 26 24 18C26 26 28 34 30 42C36 42 40 38 40 32C40 22 34 12 24 4Z" fill="#008075"/>
      <path d="M24 18V42" stroke="#C9A227" stroke-width="2" stroke-linecap="round"/>
    </svg>
  `;
}

export function buildCertificateMarkup(certificate: CourseCertificate): string {
  const courseName = escapeHtml(
    formatCertificateCourseName(certificate.courseName),
  );
  const userName = escapeHtml(certificate.userName);
  const issuedAt = escapeHtml(certificate.issuedAt);
  const logo = certificate.logo
    ? `<img class="main-brand-logo" src="${escapeHtml(certificate.logo)}" alt="" />`
    : "";
  const watermark = certificate.logo
    ? `<div class="watermark"><img src="${escapeHtml(certificate.logo)}" alt="" /></div>`
    : "";

  return `
    <div class="certificate">
      ${watermark}
      ${decorSvg()}

      <header class="certificate-header">
        <div class="partner-brand">
          ${partnerIconSvg()}
          <p class="partner-text">شركة ازر للتعليم</p>
        </div>
        <div class="main-brand">
          <div class="main-brand-text">
            <p class="main-brand-name">ملكات</p>
            <p class="main-brand-tagline">تأسيس كفايات الأطفال</p>
          </div>
          ${logo}
        </div>
      </header>

      <main class="certificate-body">
        <p class="award-line">
          تم منح هذه الشهادة بتاريخ
          <span class="date">${issuedAt}</span>
          إلى
        </p>
        <div class="name-pill">${userName}</div>
        <p class="program-line">
          لإتمام برنامج
          <span class="program-name">${courseName}</span>
          لتأسيس كفايات الأطفال
        </p>
        <p class="competencies">
          كفايات شرعية - كفايات قيمية - كفايات شخصية - كفايات ممتدة
        </p>
      </main>

      <footer class="certificate-footer">
        <div class="signature-block">
          <p class="signature-title">المدير التنفيذي</p>
          <div class="signature-line"></div>
        </div>
      </footer>
    </div>
  `;
}

export function buildCertificatePrintHtml(
  certificate: CourseCertificate,
  origin: string,
): string {
  const escape = escapeHtml;
  const examResult = [
    certificate.grade?.trim(),
    certificate.score != null ? `${certificate.score}%` : null,
  ].filter(Boolean).join(" · ");
  const issueDate = certificate.issuedAtHijri || certificate.issuedAt;
  const parsedIssueDate = new Date(issueDate);
  const formattedIssueDate = Number.isNaN(parsedIssueDate.getTime())
    ? issueDate
    : new Intl.DateTimeFormat("ar-EG", { dateStyle: "long", timeZone: "UTC" }).format(parsedIssueDate);
  const medalUrl = `${origin}/certificates/figma/certificate-medal.svg`;
  const sealUrl = `${origin}/certificates/figma/certificate-seal.svg`;

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>شهادة إتمام - ${escapeHtml(certificate.courseName)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; }
    @page { size: A4 landscape; margin: 12mm; }
    html, body { min-height: 100%; }
    body { margin: 0; background: #fff; color: #181d1c; font-family: "Baloo Bhaijaan 2", Arial, Tahoma, sans-serif; }
    .page { min-height: 100vh; display: grid; place-items: center; padding: 24px; }
    .certificate { width: 100%; min-height: 180mm; padding: 10mm; border: 2px solid #fdcf4d; border-radius: 24px; background: #fff; }
    .inner { min-height: 160mm; display: flex; flex-direction: column; align-items: center; padding: 9mm 12mm; border: 2px solid #00655c4d; border-radius: 16px; background: #f6faf8; text-align: center; }
    .medal { width: 64px; height: 64px; display: grid; place-items: center; border-radius: 50%; background: #00655c; }
    .medal img { width: 32px; height: 32px; }
    .brand { margin: 8px 0 0; color: #00655c; font-size: 21px; font-weight: 700; }
    .subtitle { margin: 4px 0 0; color: #765b00; font-size: 16px; font-weight: 700; }
    .divider { width: 96px; height: 4px; margin: 22px 0; border-radius: 99px; background: #fdcf4d; }
    .copy { max-width: 672px; margin: 0; color: #3e4947; font-size: 16px; line-height: 1.8; }
    .name { max-width: 100%; margin: 8px 0 0; overflow-wrap: anywhere; color: #00655c; font-size: 38px; font-weight: 700; }
    .course { max-width: 100%; margin: 4px 0 0; overflow-wrap: anywhere; font-size: 25px; font-weight: 700; line-height: 1.7; }
    .result { margin: 8px 0 0; color: #3e4947; font-size: 15px; }
    .meta { width: min(100%, 672px); display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 18px; margin-top: auto; padding-top: 20px; border-top: 1px solid #bdc9c6; }
    .meta-item { display: grid; gap: 6px; font-size: 13px; }
    .meta-label { color: #3e4947; font-size: 12px; font-weight: 700; }
    .seal { min-width: 173px; height: 46px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 0 18px; border-radius: 12px; background: #fdcf4d; font-size: 14px; font-weight: 700; }
    .seal img { width: 15px; height: 15px; }
    @media print { .page { min-height: 0; padding: 0; } .certificate { min-height: 180mm; } }
  </style>
</head>
<body>
  <div class="page">
    <section class="certificate"><article class="inner">
      <span class="medal"><img src="${escape(medalUrl)}" alt="" /></span>
      <p class="brand">منصة ملكات لتأسيس كفايات الأطفال</p>
      <p class="subtitle">شهادة إتمام واجتياز معتمدة</p>
      <span class="divider" aria-hidden="true"></span>
      <p class="copy">تشهد إدارة منصة ملكات بأن الطالبة</p>
      <p class="name">${escape(certificate.userName)}</p>
      <p class="copy" style="margin-top:16px">قد أتمت بنجاح جميع مراحل ومتطلبات</p>
      <p class="course">${escape(certificate.courseName)}</p>
      <p class="result">${examResult ? `واجتازت التقويم النهائي بتقدير ${escape(examResult)}` : "وأتمت متطلبات البرنامج التعليمي بنجاح"}</p>
      <footer class="meta">
        <div class="meta-item"><span class="meta-label">تاريخ الإصدار</span><span>${escape(formattedIssueDate)}</span></div>
        <span class="seal">معتمد رسميًا<img src="${escape(sealUrl)}" alt="" /></span>
        <div class="meta-item"><span class="meta-label">رقم الشهادة</span><span>${escape(certificate.certificateNumber || "—")}</span></div>
      </footer>
    </article></section>
  </div>
  <script>
    window.addEventListener("load", function () {
      setTimeout(function () {
        window.focus();
        window.print();
      }, 700);
    });
  </script>
</body>
</html>`;
}

export function openCourseCertificatePrintWindow(
  certificate: CourseCertificate,
): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  const html = buildCertificatePrintHtml(certificate, window.location.origin);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const blobUrl = URL.createObjectURL(blob);
  const printWindow = window.open(blobUrl, "_blank");

  if (!printWindow) {
    URL.revokeObjectURL(blobUrl);
    return false;
  }

  printWindow.addEventListener("load", () => {
    URL.revokeObjectURL(blobUrl);
  });
  return true;
}
