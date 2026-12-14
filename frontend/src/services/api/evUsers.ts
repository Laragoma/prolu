import {
  clearStoredAuthSessionIfToken,
  getStoredAuthSession,
  setStoredAuthSession,
} from "./auth";
import { apiRequest } from "./client";

export type EvUserAccountInfo = {
  id: number;
  accountType: string;
  name: string;
  email: string;
  mobile: string;
  verifiedContactType: string | null;
  createdAt: number;
};

export type EvUserProfileDetails = {
  id: number;
  userId: number;
  dateOfBirth: string | null;
  gender: string | null;
  permanentAddress: string | null;
  currentAddress: string | null;
  city: string | null;
  pinCode: string | null;
  acceptedTerms: boolean | null;
  createdAt: number;
  updatedAt: number;
};

export type EvUserProfileResponse = {
  user: EvUserAccountInfo;
  profile: EvUserProfileDetails | null;
};

export type SavedAddress = {
  id: number;
  userId: number;
  name: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
  label?: string | null;
  isDefault: boolean;
  createdAt?: number;
  updatedAt?: number;
};

export type SavedAddressCreatePayload = {
  name: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
  isDefault?: boolean;
};

export type SavedAddressUpdatePayload = Partial<SavedAddressCreatePayload>;

async function authedEvUserRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const session = await getStoredAuthSession();
  if (!session) {
    throw {
      message: "Your session has expired. Please log in again.",
      status: 401,
    };
  }

  try {
    return await apiRequest<T>(path, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${session.accessToken}`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err: any) {
    if (err && typeof err === "object" && (err.status === 401 || err.status === 403)) {
      await clearStoredAuthSessionIfToken(session.accessToken);
    }
    throw err;
  }
}

export async function getMyEvUserProfile(): Promise<EvUserProfileResponse> {
  const session = await getStoredAuthSession();
  if (!session) {
    throw {
      message: "Your session has expired. Please log in again.",
      status: 401,
    };
  }

  try {
    const data = await apiRequest<EvUserProfileResponse>("/ev-users/me", {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Cache-Control": "no-store",
      },
    });
    if (data?.user && typeof data.user.id === "number") {
      const latestSession = await getStoredAuthSession();
      if (latestSession?.accessToken === session.accessToken) {
        await setStoredAuthSession(session.accessToken, {
          id: data.user.id,
          accountType: data.user.accountType,
          name: data.user.name,
          email: data.user.email,
          mobile: data.user.mobile,
        });
      }
    }
    return data;
  } catch (err: any) {
    if (err && typeof err === "object" && (err.status === 401 || err.status === 403)) {
      await clearStoredAuthSessionIfToken(session.accessToken);
    }
    throw err;
  }
}

export async function listMySavedAddresses(): Promise<SavedAddress[]> {
  const data = await authedEvUserRequest<{ addresses: SavedAddress[] }>(
    "/ev-users/saved-addresses"
  );
  return Array.isArray(data?.addresses) ? data.addresses : [];
}

export async function createSavedAddress(
  payload: SavedAddressCreatePayload
): Promise<SavedAddress> {
  const data = await authedEvUserRequest<{ address: SavedAddress }>(
    "/ev-users/saved-addresses",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
  return data.address;
}

export async function updateSavedAddress(
  addressId: number,
  payload: SavedAddressUpdatePayload
): Promise<SavedAddress> {
  const data = await authedEvUserRequest<{ address: SavedAddress }>(
    `/ev-users/saved-addresses/${addressId}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );
  return data.address;
}

export async function setDefaultSavedAddress(
  addressId: number
): Promise<SavedAddress> {
  const data = await authedEvUserRequest<{ address: SavedAddress }>(
    `/ev-users/saved-addresses/${addressId}/default`,
    {
      method: "PATCH",
    }
  );
  return data.address;
}

export async function deleteSavedAddress(addressId: number): Promise<void> {
  await authedEvUserRequest<{ deleted: boolean; id: number }>(
    `/ev-users/saved-addresses/${addressId}`,
    {
      method: "DELETE",
    }
  );
}

export type SessionStatus = "active" | "logged_out" | "expired";

export type LoggedInSession = {
  id: number;
  deviceName: string;
  platform: string;
  osVersion: string | null;
  appVersion: string | null;
  status?: SessionStatus;
  createdAt: number;
  lastLoginAt?: number;
  lastActiveAt: number;
  expiresAt: number;
  revokedAt?: number | null;
  loggedOutAt?: number | null;
  isCurrent: boolean;
};

export type LoggedInSessionsResponse = {
  activeSessions: LoggedInSession[];
  history: LoggedInSession[];
};

export async function listMySessions(): Promise<LoggedInSessionsResponse> {
  const data = await authedEvUserRequest<{
    sessions?: LoggedInSession[];
    activeSessions?: LoggedInSession[];
    history?: LoggedInSession[];
  }>("/ev-users/sessions");
  const activeSessions = Array.isArray(data?.activeSessions)
    ? data.activeSessions
    : Array.isArray(data?.sessions)
      ? data.sessions
      : [];
  const history = Array.isArray(data?.history) ? data.history : [];
  return { activeSessions, history };
}

export async function revokeMySession(
  sessionId: number
): Promise<{ ok: boolean; revokedId: number; revokedCurrent: boolean }> {
  return authedEvUserRequest<{ ok: boolean; revokedId: number; revokedCurrent: boolean }>(
    `/ev-users/sessions/${sessionId}`,
    {
      method: "DELETE",
    }
  );
}

export async function revokeOtherSessions(): Promise<{
  ok: boolean;
  revokedCount: number;
}> {
  return authedEvUserRequest<{ ok: boolean; revokedCount: number }>(
    "/ev-users/sessions",
    {
      method: "DELETE",
    }
  );
}
