import { TEACHER_API_ENDPOINTS } from "@/src/constants/api";
import type { OrganizationStudentStagesData } from "@/src/features/organization/types/progress";
import { getTeacherApiErrorMessage } from "@/src/features/teacher/api/teacherApiErrors";
import type {
  TeacherPagination,
  TeacherStudentFormPayload,
  TeacherStudentItem,
  TeacherStudentsListData,
} from "@/src/features/teacher/types";
import { apiClient, ensureCsrfCookie } from "@/src/lib/apiClient";

type StudentsListApiResponse = {
  success?: boolean;
  message?: string;
  meta?: {
    students_count?: number;
    max_students?: number;
  };
  data?: TeacherStudentItem[];
  pagination?: TeacherPagination;
};

type StudentMutationResult = {
  success: boolean;
  message: string;
  student?: TeacherStudentItem;
};

type ToggleStatusResult = {
  success: boolean;
  message: string;
  is_active?: boolean;
};

export async function fetchTeacherStudents(params?: {
  page?: number;
  search?: string;
  course_slug?: string;
  is_active?: string;
}): Promise<TeacherStudentsListData | null> {
  try {
    const { data, status } = await apiClient.get<StudentsListApiResponse>(
      TEACHER_API_ENDPOINTS.students,
      {
        params: {
          page: params?.page || undefined,
          search: params?.search?.trim() || undefined,
          course_slug: params?.course_slug?.trim() || undefined,
          is_active:
            params?.is_active === "0" || params?.is_active === "1"
              ? params.is_active
              : undefined,
        },
      },
    );

    if (status >= 400 || !data.success || !Array.isArray(data.data)) {
      return null;
    }

    return {
      items: data.data,
      meta: {
        students_count: data.meta?.students_count ?? data.data.length,
        max_students: data.meta?.max_students ?? 25,
      },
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

export async function createTeacherStudent(
  payload: TeacherStudentFormPayload,
): Promise<StudentMutationResult> {
  try {
    await ensureCsrfCookie();

    const { data, status } = await apiClient.post<{
      success?: boolean;
      message?: string;
      data?: TeacherStudentItem;
    }>(TEACHER_API_ENDPOINTS.students, {
      ...payload,
      phone_code: payload.phone_code ?? "966",
    });

    if (status >= 400 || !data.success) {
      return {
        success: false,
        message: data.message ?? "تعذر إضافة الطالب",
      };
    }

    return {
      success: true,
      message: data.message ?? "تم إضافة الطالب بنجاح",
      student: data.data,
    };
  } catch (error) {
    return {
      success: false,
      message: getTeacherApiErrorMessage(error, "تعذر إضافة الطالب، حاول مرة أخرى"),
    };
  }
}

export async function updateTeacherStudent(
  studentSlug: string,
  payload: TeacherStudentFormPayload,
): Promise<StudentMutationResult> {
  try {
    await ensureCsrfCookie();

    const { data, status } = await apiClient.post<{
      success?: boolean;
      message?: string;
      data?: TeacherStudentItem;
    }>(TEACHER_API_ENDPOINTS.studentBySlug(studentSlug), {
      ...payload,
      phone_code: payload.phone_code ?? "966",
    });

    if (status >= 400 || !data.success) {
      return {
        success: false,
        message: data.message ?? "تعذر تحديث بيانات الطالب",
      };
    }

    return {
      success: true,
      message: data.message ?? "تم تحديث بيانات الطالب بنجاح",
      student: data.data,
    };
  } catch (error) {
    return {
      success: false,
      message: getTeacherApiErrorMessage(
        error,
        "تعذر تحديث بيانات الطالب، حاول مرة أخرى",
      ),
    };
  }
}

export async function toggleTeacherStudentStatus(
  studentSlug: string,
): Promise<ToggleStatusResult> {
  try {
    await ensureCsrfCookie();

    const { data, status } = await apiClient.patch<{
      success?: boolean;
      message?: string;
      data?: { slug: string; is_active: boolean };
    }>(TEACHER_API_ENDPOINTS.studentToggleStatus(studentSlug));

    if (status >= 400 || !data.success) {
      return {
        success: false,
        message: data.message ?? "تعذر تغيير حالة الطالب",
      };
    }

    return {
      success: true,
      message: data.message ?? "تم تحديث حالة الطالب بنجاح",
      is_active: data.data?.is_active,
    };
  } catch (error) {
    return {
      success: false,
      message: getTeacherApiErrorMessage(
        error,
        "تعذر تغيير حالة الطالب، حاول مرة أخرى",
      ),
    };
  }
}

export async function getTeacherStudentStages(
  studentSlug: string,
  signal?: AbortSignal,
): Promise<OrganizationStudentStagesData> {
  const { data } = await apiClient.get<{
    success: boolean;
    message: string;
    data: OrganizationStudentStagesData;
  }>(TEACHER_API_ENDPOINTS.studentStages(studentSlug), { signal });
  if (!data.success || !data.data) {
    throw new Error(data.message || "تعذر تحميل مراحل الطالب.");
  }
  return data.data;
}
