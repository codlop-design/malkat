import axios from "axios";

import { TEACHER_API_ENDPOINTS } from "@/src/constants/api";
import type {
  TeacherQualificationData,
  TeacherQualificationItem,
} from "@/src/features/teacher/types";
import { apiClient, ensureCsrfCookie } from "@/src/lib/apiClient";

type QualificationMutationResult = {
  success: boolean;
  message: string;
  item?: TeacherQualificationItem;
};

type ApiEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string; errors?: Record<string, string[]> }
      | undefined;

    const firstFieldError = data?.errors
      ? Object.values(data.errors).flat()[0]
      : undefined;

    if (typeof firstFieldError === "string" && firstFieldError.trim()) {
      return firstFieldError;
    }

    if (typeof data?.message === "string" && data.message.trim()) {
      return data.message;
    }
  }

  return fallback;
}

export async function fetchTeacherQualification(): Promise<TeacherQualificationData | null> {
  try {
    const { data, status } = await apiClient.get<
      ApiEnvelope<TeacherQualificationData>
    >(TEACHER_API_ENDPOINTS.qualification);

    if (status >= 400 || !data.success || !data.data) {
      return null;
    }

    return data.data;
  } catch {
    return null;
  }
}

export async function uploadQualificationItem(
  file: File,
  type = "video",
): Promise<QualificationMutationResult> {
  const formData = new FormData();
  formData.append("type", type);
  formData.append("file", file);

  try {
    await ensureCsrfCookie();

    const { data, status } = await apiClient.post<
      ApiEnvelope<TeacherQualificationItem>
    >(TEACHER_API_ENDPOINTS.qualification, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (status >= 400 || !data.success) {
      return {
        success: false,
        message: data.message ?? "تعذر رفع ملف التأهيل",
      };
    }

    return {
      success: true,
      message: data.message ?? "تم رفع ملف التأهيل بنجاح",
      item: data.data,
    };
  } catch (error) {
    return {
      success: false,
      message: getApiErrorMessage(error, "تعذر رفع ملف التأهيل، حاول مرة أخرى"),
    };
  }
}

export async function reuploadQualificationItem(
  itemSlug: string,
  file: File,
): Promise<QualificationMutationResult> {
  const formData = new FormData();
  formData.append("file", file);

  try {
    await ensureCsrfCookie();

    const { data, status } = await apiClient.post<
      ApiEnvelope<TeacherQualificationItem>
    >(TEACHER_API_ENDPOINTS.qualificationReupload(itemSlug), formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (status >= 400 || !data.success) {
      return {
        success: false,
        message: data.message ?? "تعذر إعادة رفع ملف التأهيل",
      };
    }

    return {
      success: true,
      message: data.message ?? "تم إعادة رفع الملف بنجاح",
      item: data.data,
    };
  } catch (error) {
    return {
      success: false,
      message: getApiErrorMessage(
        error,
        "تعذر إعادة رفع الملف، حاول مرة أخرى",
      ),
    };
  }
}
