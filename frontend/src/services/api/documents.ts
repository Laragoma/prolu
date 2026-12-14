import { Platform } from "react-native";
import { BASE_URL } from "./client";

export type PendingDocument = { uri: string; name?: string; mimeType?: string };

// Files picked during supplier registration, kept here until the account exists.
const pending = new Map<string, PendingDocument>();

export const clearDocuments = () => pending.clear();

export const setDocument = (kind: string, document: PendingDocument | null) => {
  if (document?.uri) pending.set(kind, document);
  else pending.delete(kind);
};

export const hasDocument = (kind: string) => pending.has(kind);

const send = (token: string, body: FormData) =>
  new Promise<void>((resolve, reject) => {
    // XMLHttpRequest can send a phone file by its URI.
    const request = new XMLHttpRequest();
    request.open("POST", `${BASE_URL}/suppliers/me/documents`);
    request.setRequestHeader("Authorization", `Bearer ${token}`);
    request.onload = () => {
      if (request.status < 300) return resolve();
      let message = "Could not upload a document.";
      try {
        const detail = JSON.parse(request.responseText).detail;
        if (typeof detail === "string") message = detail;
      } catch {}
      reject(new Error(message));
    };
    request.onerror = () => reject(new Error("Network error while uploading documents."));
    request.send(body);
  });

/** Uploads the picked files and returns how many were sent. */
export async function uploadDocuments(token: string) {
  let uploaded = 0;
  console.log("Documents to upload:", Array.from(pending.keys()));
  for (const [kind, { uri, name, mimeType }] of Array.from(pending)) {
    const extension = uri.split("?")[0].match(/\.(pdf|png|webp|jpe?g)$/i)?.[1]?.toLowerCase();
    const filename = name || `${kind}.${extension ?? "jpg"}`;
    const body = new FormData();
    body.append("kind", kind);

    if (Platform.OS === "web") {
      body.append("file", await (await fetch(uri)).blob(), filename);
    } else {
      const type = mimeType || (extension === "pdf" ? "application/pdf" : "image/jpeg");
      body.append("file", { uri, name: filename, type } as any);
    }

    try {
      await send(token, body);
    } catch (error: any) {
      throw new Error(`${filename}: ${error.message}`);
    }
    pending.delete(kind);
    uploaded += 1;
  }
  return uploaded;
}
