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

export type UploadProgressInfo = {
  chunkIndex: number;
  totalChunks: number;
  percentage: number;
};

type VideoChunkInitResponse = {
  upload_id: string;
  total_chunks: number;
};

const VIDEO_CHUNK_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB — must match chunk_size sent at initiation

async function uploadVideoInChunks(
  file: File,
  fallbackErrorMessage: string,
  defaultSuccessMessage: string,
  itemSlug?: string,
  onProgress?: (progress: UploadProgressInfo) => void,
): Promise<QualificationMutationResult> {
  const totalChunks = Math.max(1, Math.ceil(file.size / VIDEO_CHUNK_SIZE_BYTES));

  // 1) Initiate chunked upload
  const initRes = await apiClient.post<ApiEnvelope<VideoChunkInitResponse>>(
    TEACHER_API_ENDPOINTS.qualificationVideoChunksInit,
    {
      filename: file.name,
      total_size: file.size,
      total_chunks: totalChunks,
      chunk_size: VIDEO_CHUNK_SIZE_BYTES,
      ...(itemSlug ? { item_slug: itemSlug } : {}),
    },
  );

  if (
    initRes.status >= 400 ||
    !initRes.data.success ||
    !initRes.data.data?.upload_id
  ) {
    return {
      success: false,
      message: initRes.data.message ?? fallbackErrorMessage,
    };
  }

  const uploadId = initRes.data.data.upload_id;
  const serverTotalChunks = initRes.data.data.total_chunks || totalChunks;

  // 2) Upload chunks (index starts at 0)
  for (let i = 0; i < serverTotalChunks; i++) {
    const start = i * VIDEO_CHUNK_SIZE_BYTES;
    const end = Math.min(start + VIDEO_CHUNK_SIZE_BYTES, file.size);
    const formData = new FormData();
    formData.append("chunk", file.slice(start, end));

    const chunkRes = await apiClient.post<ApiEnvelope<unknown>>(
      TEACHER_API_ENDPOINTS.qualificationVideoChunkUpload(uploadId, i),
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );

    if (chunkRes.status >= 400 || !chunkRes.data.success) {
      return {
        success: false,
        message: chunkRes.data.message ?? fallbackErrorMessage,
      };
    }

    onProgress?.({
      chunkIndex: i + 1,
      totalChunks: serverTotalChunks,
      percentage: Math.round(((i + 1) / serverTotalChunks) * 100),
    });
  }

  // 3) Complete chunked upload
  const completeRes = await apiClient.post<
    ApiEnvelope<TeacherQualificationItem>
  >(TEACHER_API_ENDPOINTS.qualificationVideoChunksComplete(uploadId));

  if (completeRes.status >= 400 || !completeRes.data.success) {
    return {
      success: false,
      message: completeRes.data.message ?? fallbackErrorMessage,
    };
  }

  return {
    success: true,
    message: completeRes.data.message ?? defaultSuccessMessage,
    item: completeRes.data.data,
  };
}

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
  onProgress?: (progress: UploadProgressInfo) => void,
): Promise<QualificationMutationResult> {
  try {
    await ensureCsrfCookie();

    if (type === "video") {
      return await uploadVideoInChunks(
        file,
        "تعذر رفع متطلب التأهيل",
        "تم رفع متطلب التأهيل بنجاح",
        undefined,
        onProgress,
      );
    }

    const formData = new FormData();
    formData.append("type", type);
    formData.append("file", file);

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
  type?: "video" | "personal_photo" | "id_document",
  onProgress?: (progress: UploadProgressInfo) => void,
): Promise<QualificationMutationResult> {
  try {
    await ensureCsrfCookie();

    if (type === "video") {
      return await uploadVideoInChunks(
        file,
        "تعذر تحديث ملف التأهيل",
        "تم تحديث الملف بنجاح",
        itemSlug,
        onProgress,
      );
    }

    const formData = new FormData();
    formData.append("file", file);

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
