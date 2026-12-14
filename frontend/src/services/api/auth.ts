import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiRequest } from "./client";
import { getCurrentDeviceInfo } from "./deviceInfo";

export type ContactType = "mobile" | "email";

export type SupplierApprovalStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "suspended";

export type AuthUser = {
  id: number;
  accountType: string;
  name: string;
  email: string;
  mobile: string;
  approvalStatus?: SupplierApprovalStatus | "verified" | (string & {});
};

const AUTH_TOKEN_KEY = "accessToken";
const AUTH_USER_KEY = "user";

const BASE64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function decodeBase64Url(segment: string): string | null {
  try {
    const padded = segment.replace(/-/g, "+").replace(/_/g, "/");
    const padLength = (4 - (padded.length % 4)) % 4;
    const normalized = padded + "=".repeat(padLength);
    if (typeof atob === "function") {
      return atob(normalized);
    }
    const clean = normalized.replace(/=+$/, "");
    let output = "";
    for (let i = 0; i < clean.length; i += 4) {
      const a = BASE64_CHARS.indexOf(clean[i]);
      const b = BASE64_CHARS.indexOf(clean[i + 1]);
      const c = i + 2 < clean.length ? BASE64_CHARS.indexOf(clean[i + 2]) : -1;
      const d = i + 3 < clean.length ? BASE64_CHARS.indexOf(clean[i + 3]) : -1;
      if (a < 0 || b < 0) return null;
      output += String.fromCharCode((a << 2) | (b >> 4));
      if (c >= 0) output += String.fromCharCode(((b & 15) << 4) | (c >> 2));
      if (d >= 0) output += String.fromCharCode(((c & 3) << 6) | d);
    }
    return output;
  } catch {
    return null;
  }
}

export function isAccessTokenValid(token: string): boolean {
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const decoded = decodeBase64Url(parts[1]);
  if (!decoded) return false;
  try {
    const payload = JSON.parse(decoded);
    if (!payload || typeof payload !== "object") return false;
    if (payload.purpose !== "access" || !payload.sub) return false;
    if (typeof payload.sid !== "string" || !payload.sid.trim()) return false;
    if (typeof payload.exp !== "number") return false;
    return payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

export async function setStoredAuthSession(accessToken: string, user: AuthUser): Promise<void> {
  await AsyncStorage.multiSet([
    [AUTH_TOKEN_KEY, accessToken],
    [AUTH_USER_KEY, JSON.stringify(user)],
  ]);
}

export async function getStoredAuthUser(): Promise<AuthUser | null> {
  const session = await getStoredAuthSession();
  return session?.user ?? null;
}

export async function getStoredAuthSession(): Promise<{
  accessToken: string;
  user: AuthUser;
} | null> {
  const entries = await AsyncStorage.multiGet([AUTH_TOKEN_KEY, AUTH_USER_KEY]);
  const accessToken = entries[0]?.[1];
  const rawUser = entries[1]?.[1];
  if (!accessToken || !rawUser || !isAccessTokenValid(accessToken)) {
    if (accessToken || rawUser) {
      await clearStoredAuthSession();
    }
    return null;
  }
  try {
    const user = JSON.parse(rawUser);
    if (
      user &&
      typeof user === "object" &&
      typeof user.id === "number" &&
      typeof user.name === "string" &&
      typeof user.accountType === "string"
    ) {
      return { accessToken, user: user as AuthUser };
    }
    await clearStoredAuthSession();
    return null;
  } catch {
    await clearStoredAuthSession();
    return null;
  }
}

export async function validateStoredAuthSession(): Promise<{
  accessToken: string;
  user: AuthUser;
  verifiedOnline: boolean;
} | null> {
  const session = await getStoredAuthSession();
  if (!session) return null;

  const accountType = String(session.user.accountType || "").trim().toLowerCase();
  try {
    if (accountType === "supplier" || accountType === "vendor") {
      const data = await apiRequest<{
        approvalStatus?: string;
        user?: AuthUser;
        profile?: { approvalStatus?: string } | null;
      }>("/suppliers/me", {
        headers: { Authorization: `Bearer ${session.accessToken}` },
      });
      const updatedUser: AuthUser = {
        ...session.user,
        ...(data.user ?? {}),
        approvalStatus:
          data.approvalStatus ??
          data.profile?.approvalStatus ??
          session.user.approvalStatus ??
          "pending",
      };
      await setStoredAuthSession(session.accessToken, updatedUser);
      return { accessToken: session.accessToken, user: updatedUser, verifiedOnline: true };
    }

    if (accountType === "ev user" || accountType === "user" || accountType === "customer") {
      await apiRequest<{ vehicles: unknown[] }>("/ev-users/vehicles", {
        headers: { Authorization: `Bearer ${session.accessToken}` },
      });
      return { ...session, verifiedOnline: true };
    }

    return { ...session, verifiedOnline: false };
  } catch (err: any) {
    if (err && typeof err === "object" && (err.status === 401 || err.status === 403)) {
      await clearStoredAuthSessionIfToken(session.accessToken);
      return null;
    }
    return { ...session, verifiedOnline: false };
  }
}

export async function fetchSupplierApprovalStatus(accessToken: string): Promise<string> {
  try {
    const data = await apiRequest<{
      approvalStatus?: string;
      profile?: { approvalStatus?: string } | null;
    }>("/suppliers/me", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return String(data.approvalStatus || data.profile?.approvalStatus || "pending")
      .trim()
      .toLowerCase();
  } catch {
    return "pending";
  }
}

export async function clearStoredAuthSession(): Promise<void> {
  await AsyncStorage.multiRemove([AUTH_TOKEN_KEY, AUTH_USER_KEY]);
}

export async function clearStoredAuthSessionIfToken(expectedToken: string): Promise<boolean> {
  const latestToken = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
  if (latestToken !== expectedToken) {
    return false;
  }
  await clearStoredAuthSession();
  return true;
}

export type LogoutResult = {
  localCleared: boolean;
  serverRevoked: boolean;
  errorMessage?: string;
};

export async function logoutCurrentSession(options?: {
  forceLocalOnly?: boolean;
}): Promise<LogoutResult> {
  const storedToken = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
  if (!storedToken) {
    await clearStoredAuthSession();
    return { localCleared: true, serverRevoked: true };
  }

  if (options?.forceLocalOnly) {
    await clearStoredAuthSessionIfToken(storedToken);
    return {
      localCleared: true,
      serverRevoked: false,
      errorMessage:
        "Signed out locally, but the session was not confirmed revoked on the server.",
    };
  }

  try {
    await apiRequest<{ ok: boolean }>("/auth/logout", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${storedToken}`,
        "Cache-Control": "no-store",
      },
    });
    await clearStoredAuthSessionIfToken(storedToken);
    return { localCleared: true, serverRevoked: true };
  } catch (err: any) {
    if (err && typeof err === "object" && (err.status === 401 || err.status === 403)) {
      await clearStoredAuthSessionIfToken(storedToken);
      return { localCleared: true, serverRevoked: true };
    }
    return {
      localCleared: false,
      serverRevoked: false,
      errorMessage:
        err?.message ||
        "Unable to revoke session on the server. Please check your connection.",
    };
  }
}

const post = <T>(path: string, body: unknown) =>
  apiRequest<T>(`/auth${path}`, { method: "POST", body: JSON.stringify(body) });

export const sendOtp = (contact: string, contactType: string) =>
  post<{ delivery: "email" | "sms" | "console" }>("/otp/send", { contact, contactType });

export const verifyOtp = (contact: string, contactType: string, otp: string) =>
  post<{ verificationToken: string }>("/otp/verify", { contact, contactType, otp });

export type RegisterBankAccountInput = {
  accountHolderName: string;
  bankName: string;
  accountNumber: string;
  confirmAccountNumber: string;
  ifscCode: string;
  panNumber: string;
  isPrimary?: boolean;
};

export const registerAccount = (body: {
  verificationToken: string;
  accountType: string;
  name: string;
  email: string;
  mobile: string;
  password: string;
  profile: Record<string, string>;
  bankAccounts?: RegisterBankAccountInput[];
}) => post<{ user: AuthUser; uploadToken?: string }>("/register", body);

export const sendResetOtp = (contact: string, contactType: ContactType) =>
  post<{ delivery: "email" | "sms" | "console" }>("/password/otp/send", { contact, contactType });

export const verifyResetOtp = (contact: string, contactType: ContactType, otp: string) =>
  post<{ resetToken: string }>("/password/otp/verify", { contact, contactType, otp });

export const resetPassword = (resetToken: string, password: string) =>
  post<{ ok: boolean }>("/password/reset", { resetToken, password });

export const login = async (identifier: string, password: string) => {
  const deviceInfo = await getCurrentDeviceInfo();
  return post<{ accessToken: string; user: AuthUser }>("/login", {
    identifier,
    password,
    deviceInfo,
  });
};
