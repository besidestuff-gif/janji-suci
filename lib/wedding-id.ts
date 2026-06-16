import type { WeddingData } from "./types";
import { defaultWeddingData } from "./defaults";

const WEDDING_ID_KEY = "janji-suci-wedding-id";
const LEGACY_DATA_KEY = "janji-suci-data";

export function getStoredWeddingId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(WEDDING_ID_KEY);
}

export function setStoredWeddingId(id: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(WEDDING_ID_KEY, id);
}

export function clearStoredWeddingId(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(WEDDING_ID_KEY);
}

export function getWeddingIdFromUrl(): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get("wedding");
}

export function clearWeddingIdFromUrl(): void {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  url.searchParams.delete("wedding");
  window.history.replaceState({}, "", url.pathname + url.search);
}

/** Data lama dari localStorage — dipakai sekali saat migrasi ke cloud */
export function loadLegacyLocalData(): WeddingData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LEGACY_DATA_KEY);
    if (!raw) return null;
    return { ...defaultWeddingData, ...JSON.parse(raw) } as WeddingData;
  } catch {
    return null;
  }
}

export function clearLegacyLocalData(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(LEGACY_DATA_KEY);
}
