import { Alert, Platform } from "react-native";
import { logoutCurrentSession } from "./auth";

/**
 * Revoke the current session on the server before clearing local auth storage.
 * If the server cannot be reached, never falsely claim revocation succeeded;
 * prompt the user to retry or explicitly sign out locally only.
 */
export async function performSafeLogout(onLoggedOut: () => void): Promise<void> {
  const result = await logoutCurrentSession();
  if (result.localCleared) {
    onLoggedOut();
    return;
  }

  const message =
    "Unable to revoke this session on the server right now. Check your connection to retry, or log out on this device only (other sessions may stay active until manually removed).";

  if (Platform.OS === "web") {
    const confirmLocal =
      typeof window !== "undefined" &&
      window.confirm(`${message}\n\nPress OK to log out locally only, or Cancel to stay signed in and retry.`);
    if (confirmLocal) {
      await logoutCurrentSession({ forceLocalOnly: true });
      onLoggedOut();
    }
    return;
  }

  Alert.alert("Could Not Reach Server", message, [
    { text: "Cancel", style: "cancel" },
    {
      text: "Retry",
      onPress: () => {
        void performSafeLogout(onLoggedOut);
      },
    },
    {
      text: "Log Out Locally",
      style: "destructive",
      onPress: () => {
        void (async () => {
          await logoutCurrentSession({ forceLocalOnly: true });
          onLoggedOut();
        })();
      },
    },
  ]);
}
