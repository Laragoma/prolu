export type ApiError = { message: string; status?: number; data?: unknown };
export const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";
export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = {
    Accept: "application/json",
    "Content-Type": "application/json",
    ...(options.headers ?? {}),
  };
  try {
    const response = await fetch(`${BASE_URL}${path}`, { ...options, headers });
    const data =
      response.status === 204 ? null : await response.json().catch(() => null);
    if (!response.ok)
      throw {
        message:
          (typeof (data as any)?.detail === "string"
            ? (data as any).detail
            : (data as any)?.message) ||
          "Request failed. Please check your details.",
        status: response.status,
        data,
      } as ApiError;
    return data as T;
  } catch (error) {
    if (error && typeof error === "object" && "status" in error) throw error;
    throw {
      message: "Network error. Please check your connection.",
    } as ApiError;
  }
}
