export type UserRole = "student" | "instructor" | "organization";

export type AuthUser = {
  user_type?: UserRole | null;
  interest_status?: string | null;
  interest_status_label?: string | null;
  qualification_status?: string | null;
  qualification_status_label?: string | null;
  id: number;
  name: string;
  phone_code: string;
  phone: string;
  full_phone: string;
  email: string;
  has_password?: boolean;
  is_active: boolean;
  policies_accepted: boolean;
};

export type LoginResult = {
  success: boolean;
  message: string;
  user?: AuthUser;
};

export type SendOtpResult = {
  success: boolean;
  message: string;
  verificationToken?: string;
};

export type VerifyOtpResult = {
  success: boolean;
  message: string;
  user?: AuthUser;
};

export type PasswordResetSendResult = {
  success: boolean;
  message: string;
  verificationToken?: string;
};

export type PasswordResetVerifyResult = {
  success: boolean;
  message: string;
  resetToken?: string;
};

export type PasswordResetResetResult = {
  success: boolean;
  message: string;
};
