import { VERSION } from "./version";

export const AUTH_API_ENDPOINTS = {
  csrfCookie: `${VERSION}/sanctum/csrf-cookie`,
  login: `${VERSION}/auth/login`,
  logout: `${VERSION}/auth/logout`,
  user: `${VERSION}/auth/user`,
  register: `${VERSION}/auth/register`,
  profile: `${VERSION}/auth/profile`,
  changePassword: `${VERSION}/auth/change-password`,
  passwordResetSend: `${VERSION}/auth/password-reset/send`,
  passwordResetVerify: `${VERSION}/auth/password-reset/verify`,
  passwordResetReset: `${VERSION}/auth/password-reset/reset`,
  otpSend: `${VERSION}/auth/otp/send`,
  otpVerify: `${VERSION}/auth/otp/verify`,
  studentCertificates: `${VERSION}/student/certificates`,
  studentAssessments: `${VERSION}/student/assessments`,
  studentCourses: `${VERSION}/student/courses`,
} as const;
