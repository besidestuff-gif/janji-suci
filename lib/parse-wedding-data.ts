import type { WeddingData } from "@/lib/types";
import { defaultWeddingData } from "@/lib/defaults";

export function parseWeddingData(raw: unknown): WeddingData {
  if (!raw || typeof raw !== "object") return defaultWeddingData;
  const parsed = raw as Partial<WeddingData>;
  return {
    profile: { ...defaultWeddingData.profile, ...parsed.profile },
    checklist: Array.isArray(parsed.checklist)
      ? parsed.checklist
      : defaultWeddingData.checklist,
    budget: Array.isArray(parsed.budget)
      ? parsed.budget
      : defaultWeddingData.budget,
    guests: Array.isArray(parsed.guests)
      ? parsed.guests
      : defaultWeddingData.guests,
  };
}
