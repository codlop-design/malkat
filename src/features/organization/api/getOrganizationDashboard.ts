import axios from "axios";

import { ORGANIZATION_API_ENDPOINTS } from "@/src/constants/api";
import { apiClient } from "@/src/lib/apiClient";
import type {
  OrganizationCourseSummary,
  OrganizationDashboardResponse,
  OrganizationDashboardSummary,
} from "../types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function parseCourse(value: unknown): OrganizationCourseSummary | null {
  if (!isRecord(value)) return null;
  if (typeof value.slug !== "string" || typeof value.title !== "string") {
    return null;
  }
  return { slug: value.slug, title: value.title };
}

function parseDashboardSummary(value: unknown): OrganizationDashboardSummary {
  if (!isRecord(value) || !Array.isArray(value.courses)) {
    throw new Error("بيانات لوحة الجهة غير مكتملة من الخادم.");
  }

  const courses = value.courses.map(parseCourse);
  if (courses.some((course) => course === null)) {
    throw new Error("تعذر قراءة البرامج المسجلة لدى الجهة.");
  }

  const {
    teachers_count,
    students_count,
    overall_progress_percentage,
    pending_corrections_count,
  } = value;

  if (
    !isNonNegativeInteger(teachers_count) ||
    !isNonNegativeInteger(students_count) ||
    !isNonNegativeInteger(pending_corrections_count) ||
    typeof overall_progress_percentage !== "number" ||
    !Number.isFinite(overall_progress_percentage) ||
    overall_progress_percentage < 0 ||
    overall_progress_percentage > 100
  ) {
    throw new Error("تعذر قراءة إحصائيات لوحة الجهة من الخادم.");
  }

  return {
    courses: courses as OrganizationCourseSummary[],
    teachers_count,
    students_count,
    overall_progress_percentage,
    pending_corrections_count,
  };
}

export async function getOrganizationDashboard(): Promise<OrganizationDashboardResponse> {
  const response = await apiClient.get<unknown>(
    ORGANIZATION_API_ENDPOINTS.dashboardSummary,
  );

  if (!isRecord(response.data)) {
    throw new Error("استجابة لوحة الجهة غير صالحة.");
  }

  if (response.data.success !== true) {
    throw new Error(
      typeof response.data.message === "string"
        ? response.data.message
        : "تعذر تحميل لوحة الجهة.",
    );
  }

  if (typeof response.data.message !== "string") {
    throw new Error("استجابة لوحة الجهة غير مكتملة.");
  }

  return {
    success: true,
    message: response.data.message,
    data: parseDashboardSummary(response.data.data),
    timestamp:
      typeof response.data.timestamp === "string"
        ? response.data.timestamp
        : undefined,
  };
}

export function getOrganizationDashboardError(error: unknown): {
  kind: "unauthorized" | "forbidden" | "error";
  message: string;
} {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401) {
      return {
        kind: "unauthorized",
        message: "انتهت جلسة الدخول. سجّل الدخول مرة أخرى لمتابعة لوحة الجهة.",
      };
    }
    if (error.response?.status === 403) {
      return {
        kind: "forbidden",
        message: "لا تملك صلاحية الوصول إلى لوحة هذه الجهة.",
      };
    }
  }

  return {
    kind: "error",
    message:
      error instanceof Error
        ? error.message
        : "تعذر تحميل بيانات لوحة الجهة. حاول مرة أخرى.",
  };
}
