const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api/v1";
const TOKEN = "evconnect_admin_token";
const FLAG = "evconnect_admin_logged_in";

const clearSession = () => {
  for (const storage of [localStorage, sessionStorage]) {
    storage.removeItem(TOKEN);
    storage.removeItem(FLAG);
  }
};

async function request(path: string, init: RequestInit = {}) {
  const token = localStorage.getItem(TOKEN) ?? sessionStorage.getItem(TOKEN);
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  } catch {
    throw new Error("Cannot reach the backend. Is it running on port 8000?");
  }

  if (!response.ok) {
    if (response.status === 401 && path !== "/admin/login") {
      clearSession();
      window.location.assign("/");
    }
    const data = await response.json().catch(() => null);
    throw new Error(typeof data?.detail === "string" ? data.detail : "Request failed.");
  }
  return response;
}

export async function adminLogin(email: string, password: string, remember: boolean) {
  const response = await request("/admin/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  const { accessToken } = await response.json();
  clearSession();
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem(TOKEN, accessToken);
  storage.setItem(FLAG, "true");
}

export const getJson = async <T>(path: string): Promise<T> => (await request(path)).json();

export const patchJson = (path: string, body: unknown) =>
  request(path, { method: "PATCH", body: JSON.stringify(body) });

export const deleteItem = (path: string) => request(path, { method: "DELETE" });

export async function openDocument(id: number) {
  // Open the tab immediately, or the browser blocks it as a popup.
  const tab = window.open("", "_blank");
  try {
    const blob = await (await request(`/admin/documents/${id}`)).blob();
    const url = URL.createObjectURL(blob);
    if (tab) tab.location.href = url;
    else window.location.assign(url);
  } catch (error) {
    tab?.close();
    throw error;
  }
}
