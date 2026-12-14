import { TEACHER_API_ENDPOINTS } from "@/src/constants/api";
import { getTeacherApiErrorMessage } from "@/src/features/teacher/api/teacherApiErrors";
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
  type: "video" | "personal_photo" | "id_document" = "video",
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
        message: data.message ?? "تعذر رفع متطلب التأهيل",
      };
    }

    return {
      success: true,
      message: data.message ?? "تم رفع متطلب التأهيل بنجاح",
      item: data.data,
    };
  } catch (error) {
    return {
      success: false,
      message: getTeacherApiErrorMessage(
        error,
        "تعذر رفع متطلب التأهيل، حاول مرة أخرى",
      ),
    };
  }
}

export async function submitQualificationTextItem(
  type: "national_id" | "national_address",
  value: string,
): Promise<QualificationMutationResult> {
  try {
    await ensureCsrfCookie();

    const { data, status } = await apiClient.post<
      ApiEnvelope<TeacherQualificationItem>
    >(TEACHER_API_ENDPOINTS.qualification, {
      type,
      value,
    });

    if (status >= 400 || !data.success) {
      return {
        success: false,
        message: data.message ?? "تعذر حفظ متطلب التأهيل",
      };
    }

    return {
      success: true,
      message: data.message ?? "تم حفظ متطلب التأهيل بنجاح",
      item: data.data,
    };
  } catch (error) {
    return {
      success: false,
      message: getTeacherApiErrorMessage(
        error,
        "تعذر حفظ متطلب التأهيل، حاول مرة أخرى",
      ),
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
        message: data.message ?? "تعذر تحديث ملف التأهيل",
      };
    }

    return {
      success: true,
      message: data.message ?? "تم تحديث الملف بنجاح",
      item: data.data,
    };
  } catch (error) {
    return {
      success: false,
      message: getTeacherApiErrorMessage(
        error,
        "تعذر تحديث الملف، حاول مرة أخرى",
      ),
    };
  }
}

export async function resubmitQualificationTextItem(
  itemSlug: string,
  value: string,
): Promise<QualificationMutationResult> {
  try {
    await ensureCsrfCookie();

    const { data, status } = await apiClient.post<
      ApiEnvelope<TeacherQualificationItem>
    >(TEACHER_API_ENDPOINTS.qualificationReupload(itemSlug), {
      value,
    });

    if (status >= 400 || !data.success) {
      return {
        success: false,
        message: data.message ?? "تعذر تحديث البيانات",
      };
    }

    return {
      success: true,
      message: data.message ?? "تم تحديث البيانات بنجاح",
      item: data.data,
    };
  } catch (error) {
    return {
      success: false,
      message: getTeacherApiErrorMessage(
        error,
        "تعذر تحديث البيانات، حاول مرة أخرى",
      ),
    };
  }
}
