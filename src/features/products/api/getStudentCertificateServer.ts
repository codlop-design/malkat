import "server-only";

import { AUTH_API_ENDPOINTS, PRODUCT_API_ENDPOINTS } from "@/src/constants/api";
import type { StudentCertificate, StudentPage } from "@/src/features/auth/api/studentProfileClient";
import { mapCourseCertificateResponse } from "@/src/features/products/mapCourseStages";
import type { CourseCertificateResult } from "@/src/features/products/data/courseStages";
import type { CourseCertificateApiResponse } from "@/src/features/products/types/courseStagesApi";
import { getServerApiFetchOptions } from "@/src/lib/serverApiHeaders";

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

export type CertificateLookupResult =
  | { kind: "found"; certificate: StudentCertificate }
  | { kind: "not-found" }
  | { kind: "unauthorized" | "forbidden" | "error"; message?: string };

export async function getStudentCertificateRecord(slug: string): Promise<CertificateLookupResult> {
  if (!API_URL) return { kind: "error" };

  try {
    const options = await getServerApiFetchOptions(0);
    const maxPages = 100;
    for (let page = 1; page <= maxPages; page += 1) {
      const endpoint = new URL(`${API_URL}${AUTH_API_ENDPOINTS.studentCertificates}`);
      endpoint.searchParams.set("page", String(page));
      endpoint.searchParams.set("per_page", "100");
      const response = await fetch(endpoint, options);
      if (response.status === 401 || response.status === 419) return { kind: "unauthorized" };
      if (response.status === 403) return { kind: "forbidden" };
      if (!response.ok) return { kind: "error" };

      const payload = await response.json() as StudentPage<StudentCertificate> & { success?: boolean; message?: string };
      if (payload.success === false || !Array.isArray(payload.data)) return { kind: "error", message: payload.message };
      const match = payload.data.find((item) => item.course_slug === slug);
      if (match) return { kind: "found", certificate: match };
      if (page >= (payload.pagination?.last_page ?? 1)) return { kind: "not-found" };
    }
    return { kind: "error" };
  } catch {
    return { kind: "error" };
  }
}

export type OfficialCertificateResult =
  | { kind: "found"; data: CourseCertificateResult }
  | { kind: "unavailable"; message?: string }
  | { kind: "unauthorized" | "forbidden" | "not-found" | "error"; message?: string };

export async function getOfficialCertificateServer(slug: string): Promise<OfficialCertificateResult> {
  if (!API_URL) return { kind: "error" };

  try {
    const response = await fetch(`${API_URL}${PRODUCT_API_ENDPOINTS.courseCertificate(slug)}`, {
      ...await getServerApiFetchOptions(0),
      cache: "no-store",
    });
    if (response.status === 401 || response.status === 419) return { kind: "unauthorized" };
    if (response.status === 403) return { kind: "forbidden" };
    if (response.status === 404) return { kind: "not-found" };
    const payload = await response.json().catch(() => null) as CourseCertificateApiResponse | null;
    if (response.status >= 400 || !payload || payload.success === false) {
      return { kind: "error", message: payload?.message };
    }
    const data = mapCourseCertificateResponse(payload);
    return data.earned && data.certificate
      ? { kind: "found", data }
      : { kind: "unavailable", message: data.message };
  } catch {
    return { kind: "error" };
  }
}
