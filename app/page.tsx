"use client";

import { Dashboard } from "@/components/home/Dashboard";
import { useWeddingData } from "@/hooks/useWeddingData";

export default function HomePage() {
  const { data, updateData, loaded } = useWeddingData();

  if (!loaded) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-stone-400">
        Memuat...
      </div>
    );
  }

  return (
    <Dashboard
      data={data}
      onProfileChange={(field, value) =>
        updateData((prev) => ({
          ...prev,
          profile: { ...prev.profile, [field]: value },
        }))
      }
    />
  );
}
