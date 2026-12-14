import { AUTH_API_ENDPOINTS } from "@/src/constants/api";
import { getAuthErrorMessage } from "@/src/features/auth/utils/authErrors";
import {
  registerSchema,
  type RegisterFormValues,
} from "@/src/features/auth/schemas/registerSchema";
import { apiClient, ensureCsrfCookie } from "@/src/lib/apiClient";

export type RegisterActionResult = {
  success: boolean;
  message: string;
};

export async function registerAction(
  values: RegisterFormValues,
): Promise<RegisterActionResult> {
  const parsed = registerSchema.safeParse(values);

  if (!parsed.success) {
    return {
      success: false,
      message: "يرجى التحقق من البيانات المدخلة",
    };
  }

  const data = parsed.data;
  try {
    const csrfToken = await ensureCsrfCookie();
    const { data: response, status } = await apiClient.post<{
      success?: boolean;
      message?: string;
    }>(
      AUTH_API_ENDPOINTS.register,
      {
        name: data.name,
        email: data.email || null,
        phone_code: "966",
        phone: data.phone,
        password: data.password,
        password_confirmation: data.confirmPassword,
        policies_accepted: data.acceptedTerms,
      },
      {
        withCredentials: true,
        headers: { "X-XSRF-TOKEN": csrfToken },
      },
    );

    if (status >= 400 || !response.success) {
      return {
        success: false,
        message: response.message ?? "تعذر إنشاء الحساب، حاول مرة أخرى",
      };
    }

    return {
      success: true,
      message: response.message ?? "تم إنشاء الحساب بنجاح",
    };
  } catch (error) {
    return {
      success: false,
      message: getAuthErrorMessage(error, "تعذر إنشاء الحساب، حاول مرة أخرى"),
    };
  }
}
