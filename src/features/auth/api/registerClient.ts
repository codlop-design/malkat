import axios from "axios";

import {
  registerSchema,
  type RegisterFormValues,
} from "@/src/features/auth/schemas/registerSchema";
import { apiClient, ensureCsrfCookie } from "@/src/lib/apiClient";

type RegisterResponse = {
  success?: boolean;
  message?: string;
  data?: {
    user_type?: string;
    user_type_label?: string;
  };
};

export type RegisterResult = {
  success: boolean;
  message: string;
  userType?: string;
};

export async function registerAccount(
  values: RegisterFormValues,
): Promise<RegisterResult> {
  const parsed = registerSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      message: "يرجى التحقق من البيانات المدخلة",
    };
  }

  const data = parsed.data;

  try {
    // Registration is a guest auth flow too, so bootstrap CSRF only if needed.
    await ensureCsrfCookie();

    const { data: response, status } = await apiClient.post<RegisterResponse>(
      "/v2/auth/register",
      {
        name: data.firstName,
        phone_code: "966",
        phone: data.phone,
        email: data.email || null,
        password: data.password,
        password_confirmation: data.confirmPassword,
        policies_accepted: data.acceptedTerms,
      },
    );

    if (status >= 400 || response?.success === false) {
      return {
        success: false,
        message: response?.message ?? "تعذر إنشاء الحساب، حاول مرة أخرى",
      };
    }

    return {
      success: true,
      message: response?.message ?? "تم إنشاء الحساب بنجاح",
      userType: response?.data?.user_type,
    };
  } catch (error) {
    let message = "تعذر إنشاء الحساب، حاول مرة أخرى";
    if (axios.isAxiosError(error)) {
      const apiMessage = error.response?.data?.message;
      if (typeof apiMessage === "string" && apiMessage.trim()) {
        message = apiMessage;
      }
    }

    return { success: false, message };
  }
}
