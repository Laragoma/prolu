import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { Platform } from "react-native";

const INSTALLATION_ID_KEY = "evconnect_installation_id";

export type LoginDeviceInfo = {
  installationId: string;
  deviceName: string;
  platform: string;
  osVersion: string | null;
  appVersion: string | null;
};

let pendingInstallationId: Promise<string> | null = null;

function generateUuidV4(): string {
  const cryptoObj = globalThis.crypto;
  if (cryptoObj && typeof cryptoObj.randomUUID === "function") {
    return cryptoObj.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (cryptoObj && typeof cryptoObj.getRandomValues === "function") {
    cryptoObj.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  // Set RFC 4122 version (4) and variant (10xx) bits
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export async function getOrCreateInstallationId(): Promise<string> {
  if (!pendingInstallationId) {
    pendingInstallationId = (async () => {
      try {
        const existing = (await AsyncStorage.getItem(INSTALLATION_ID_KEY))?.trim();
        if (existing && existing.length >= 8) {
          return existing;
        }
        const generated = generateUuidV4();
        await AsyncStorage.setItem(INSTALLATION_ID_KEY, generated);
        return generated;
      } catch {
        return generateUuidV4();
      }
    })();
  }
  return pendingInstallationId;
}

function cleanText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().replace(/\s+/g, " ");
  return trimmed.length > 0 ? trimmed : null;
}

function isGenericName(value: string | null): boolean {
  if (!value) return true;
  const lower = value.toLowerCase();
  return lower === "unknown" || lower === "android" || lower === "ios" || lower === "web";
}

function parseWebUserAgent(ua: string): { deviceName: string; osVersion: string | null } {
  const browser = ua.includes("Edg/")
    ? "Edge"
    : ua.includes("Chrome/") && !ua.includes("Edg/")
      ? "Chrome"
      : ua.includes("Firefox/")
        ? "Firefox"
        : ua.includes("Safari/") && !ua.includes("Chrome/")
          ? "Safari"
          : "Web Browser";

  const os = ua.includes("Windows")
    ? "Windows"
    : ua.includes("Mac OS X")
      ? "macOS"
      : ua.includes("Android")
        ? "Android"
        : /iPhone|iPad|iPod/.test(ua)
          ? "iOS"
          : ua.includes("Linux")
            ? "Linux"
            : null;

  return {
    deviceName: os ? `${browser} on ${os}` : browser,
    osVersion: os,
  };
}

export async function getCurrentDeviceInfo(): Promise<LoginDeviceInfo> {
  const installationId = await getOrCreateInstallationId();
  const appVersion = cleanText(Constants.expoConfig?.version);

  if (Platform.OS === "android") {
    const androidConsts = Platform.constants as
      | { Manufacturer?: string; Brand?: string; Model?: string; Release?: string }
      | undefined;
    const manufacturer = cleanText(androidConsts?.Manufacturer) || cleanText(androidConsts?.Brand);
    const model = cleanText(androidConsts?.Model);
    const modelLabel =
      manufacturer && model
        ? model.toLowerCase().startsWith(manufacturer.toLowerCase())
          ? model
          : `${manufacturer} ${model}`
        : model || manufacturer;
    const constName = cleanText(Constants.deviceName);
    const deviceName =
      !isGenericName(modelLabel)
        ? (modelLabel as string)
        : !isGenericName(constName)
          ? (constName as string)
          : "Android Device";
    const release = cleanText(androidConsts?.Release);
    const osVersion = release
      ? `Android ${release}`
      : Platform.Version
        ? `Android ${String(Platform.Version)}`
        : null;
    return {
      installationId,
      deviceName: deviceName.slice(0, 120),
      platform: "Android",
      osVersion,
      appVersion,
    };
  }

  if (Platform.OS === "ios") {
    const iosConsts = Constants.platform?.ios;
    const constName = cleanText(Constants.deviceName);
    const modelName = cleanText(iosConsts?.model);
    const idiom = iosConsts?.userInterfaceIdiom;
    const fallbackIos = idiom === "tablet" ? "iPad" : "iPhone";
    const deviceName =
      !isGenericName(constName)
        ? (constName as string)
        : !isGenericName(modelName)
          ? (modelName as string)
          : fallbackIos;
    const sysVer = cleanText(iosConsts?.systemVersion);
    const osVersion = sysVer
      ? `iOS ${sysVer}`
      : Platform.Version
        ? `iOS ${String(Platform.Version)}`
        : null;
    return {
      installationId,
      deviceName: deviceName.slice(0, 120),
      platform: "iOS",
      osVersion,
      appVersion,
    };
  }

  const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
  const webInfo = parseWebUserAgent(ua);
  return {
    installationId,
    deviceName: webInfo.deviceName.slice(0, 120),
    platform: "Web",
    osVersion: webInfo.osVersion,
    appVersion,
  };
}
