import axios from "axios";

export function getTeacherApiErrorMessage(
  error: unknown,
  fallback: string,
): string {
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
