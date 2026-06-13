import { isAxiosError } from "axios";

export function getErrorMessage(error: unknown, fallback = "Что-то пошло не так. Попробуйте позже."): string {
  if (isAxiosError(error)) {
    const detail = error.response?.data?.detail;

    if (typeof detail === "string") {
      return detail;
    }

    if (Array.isArray(detail) && detail.length > 0) {
      const first = detail[0];
      if (typeof first?.msg === "string") {
        return first.msg;
      }
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}
