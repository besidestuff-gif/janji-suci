"use client";

import { WeddingDataProvider } from "@/contexts/WeddingDataContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return <WeddingDataProvider>{children}</WeddingDataProvider>;
}
