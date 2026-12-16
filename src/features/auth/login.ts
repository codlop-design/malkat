import { AUTH_API_ENDPOINTS } from "@/src/constants/api";
import type {
  AuthUser,
  LoginResult,
  SendOtpResult,
  VerifyOtpResult,
} from "@/src/features/auth/types";
import type { LoginFormValues } from "@/src/features/auth/schemas/loginSchema";
import {
  getAuthErrorMessage,
  resolveAuthFailureMessage,
} from "@/src/features/auth/utils/authErrors";
import { extractAuthToken, storeClientToken } from "@/src/features/auth/token";
import { apiClient } from "@/src/lib/apiClient";

const PHONE_CODE = "966";

type ApiResponse<T = unknown> = {
  success: boolean;
  message: string;
  data?: T;
};

async function login(payload: Record<string, string>): Promise<LoginResult> {
  try {
    const { data, status } = await apiClient.post<ApiResponse<AuthUser>>(
      AUTH_API_ENDPOINTS.login,
      payload,
      {
        withCredentials: true,
      },
    );

    if (status >= 400 || !data.success) {
      return {
        success: false,
        message: resolveAuthFailureMessage(
          data.message,
          "تعذر تسجيل الدخول، تحقق من البيانات",
        ),
      };
    }

    const token = extractAuthToken(data);
    if (!token) {
      return { success: false, message: "تعذر تسجيل الدخول، لم يتم استلام رمز الدخول" };
    }
    storeClientToken(token);

    return {
      success: true,
      message: data.message ?? "تم تسجيل الدخول بنجاح",
      user: data.data,
    };
  } catch (error) {
    return {
      success: false,
      message: getAuthErrorMessage(error, "تعذر تسجيل الدخول، حاول مرة أخرى"),
    };
  }
}

export function loginWithEmail(values: LoginFormValues): Promise<LoginResult> {
  return login({
    type: "email",
    email: values.email,
    password: values.password,
  });
}

export function loginWithGoogle(googleToken: string): Promise<LoginResult> {
  return login({
    type: "google",
    google_token: googleToken,
  });
}

export async function sendOtp(phone: string): Promise<SendOtpResult> {
  try {
    const { data, status } = await apiClient.post<
      ApiResponse<{ verification_token?: string }>
    >(AUTH_API_ENDPOINTS.otpSend, { phone_code: PHONE_CODE, phone });

    if (status >= 400 || !data.success) {
      return {
        success: false,
        message: resolveAuthFailureMessage(
          data.message,
          "تعذر إرسال رمز التحقق",
        ),
      };
    }

    const verificationToken = data.data?.verification_token;
    if (!verificationToken) {
      return { success: false, message: "تعذر إرسال رمز التحقق" };
    }

    return {
      success: true,
      message: data.message ?? "تم إرسال رمز التحقق",
      verificationToken,
    };
  } catch (error) {
    return {
      success: false,
      message: getAuthErrorMessage(error, "تعذر إرسال رمز التحقق، حاول مرة أخرى"),
    };
  }
}

export async function verifyOtp(
  phone: string,
  verificationToken: string,
  otp: string,
): Promise<VerifyOtpResult> {
  try {
    const { data, status } = await apiClient.post<ApiResponse<AuthUser>>(
      AUTH_API_ENDPOINTS.otpVerify,
      {
        phone_code: PHONE_CODE,
        phone,
        verification_token: verificationToken,
        otp,
      },
    );

    if (status >= 400 || !data.success) {
      return {
        success: false,
        message: resolveAuthFailureMessage(
          data.message,
          "رمز التحقق غير صحيح",
        ),
      };
    }

    const token = extractAuthToken(data);
    if (!token) {
      return { success: false, message: "تعذر تسجيل الدخول، لم يتم استلام رمز الدخول" };
    }
    storeClientToken(token);

    return {
      success: true,
      message: data.message ?? "تم تسجيل الدخول بنجاح",
      user: data.data,
    };
  } catch (error) {
    return {
      success: false,
      message: getAuthErrorMessage(error, "تعذر التحقق من الرمز، حاول مرة أخرى"),
    };
  }
}
