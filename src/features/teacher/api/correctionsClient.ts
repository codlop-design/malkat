import { TEACHER_API_ENDPOINTS } from "@/src/constants/api";
import { getTeacherApiErrorMessage } from "@/src/features/teacher/api/teacherApiErrors";
import type {
  TeacherCorrectionItem,
  TeacherCorrectionsListData,
  TeacherCorrectionSubmitQuestion,
  TeacherPagination,
} from "@/src/features/teacher/types";
import { apiClient, ensureCsrfCookie } from "@/src/lib/apiClient";

type CorrectionsListApiResponse = {
  success?: boolean;
  message?: string;
  data?: TeacherCorrectionItem[];
  pagination?: TeacherPagination;
};

type SubmitCorrectionResult = {
  success: boolean;
  message: string;
  item?: TeacherCorrectionItem;
  statusCode?: number;
};

export async function fetchTeacherCorrections(params?: {
  page?: number;
  search?: string;
  status?: string;
  submission_type?: string;
  template_type?: string;
}): Promise<TeacherCorrectionsListData | null> {
  try {
    const { data, status } = await apiClient.get<CorrectionsListApiResponse>(
      TEACHER_API_ENDPOINTS.corrections,
      {
        params: {
          page: params?.page || undefined,
          search: params?.search?.trim() || undefined,
          status: params?.status || undefined,
          submission_type: params?.submission_type || undefined,
          template_type: params?.template_type || undefined,
        },
      },
    );

    if (status >= 400 || !data.success || !Array.isArray(data.data)) {
      return null;
    }

    return {
      items: data.data,
      pagination: data.pagination ?? {
        current_page: 1,
        last_page: 1,
        per_page: 15,
        total: data.data.length,
        from: data.data.length > 0 ? 1 : null,
        to: data.data.length > 0 ? data.data.length : null,
      },
    };
  } catch {
    return null;
  }
}

export async function fetchTeacherCorrectionDetail(
  correctionSlug: string,
): Promise<TeacherCorrectionItem | null> {
  if (!correctionSlug) return null;
  try {
    const { data, status } = await apiClient.get<{
      success?: boolean;
      data?: TeacherCorrectionItem;
    }>(TEACHER_API_ENDPOINTS.correctionBySlug(correctionSlug));

    if (status >= 400 || !data.success || !data.data) {
      return null;
    }

    return data.data;
  } catch {
    return null;
  }
}

export async function submitTeacherCorrection(
  correctionSlug: string,
  questions: TeacherCorrectionSubmitQuestion[],
): Promise<SubmitCorrectionResult> {
  try {
    await ensureCsrfCookie();

    const { data, status } = await apiClient.post<{
      success?: boolean;
      message?: string;
      data?: TeacherCorrectionItem;
    }>(TEACHER_API_ENDPOINTS.correctionBySlug(correctionSlug), {
      questions,
    });

    if (status >= 400 || !data.success) {
      return {
        success: false,
        message: data.message ?? "تعذر اعتماد التصحيح",
        statusCode: status,
      };
    }

    return {
      success: true,
      message: data.message ?? "تم حفظ واعتماد التصحيح بنجاح",
      item: data.data,
    };
  } catch (error) {
    const statusCode =
      typeof error === "object" &&
      error !== null &&
      "response" in error &&
      typeof (error as { response?: { status?: number } }).response?.status ===
        "number"
        ? (error as { response?: { status?: number } }).response?.status
        : undefined;
    return {
      success: false,
      message: getTeacherApiErrorMessage(
        error,
        "تعذر إرسال التصحيح، حاول مرة أخرى",
      ),
      statusCode,
    };
  }
}
