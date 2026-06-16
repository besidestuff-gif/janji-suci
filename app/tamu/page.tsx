"use client";

import { GuestView } from "@/components/tamu/GuestView";
import { useWeddingData } from "@/hooks/useWeddingData";

export default function TamuPage() {
  const { data, updateData, loaded } = useWeddingData();

  if (!loaded) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-stone-400">
        Memuat...
      </div>
    );
  }

  return (
    <GuestView
      guests={data.guests}
      onChange={(guests) => updateData((prev) => ({ ...prev, guests }))}
    />
  );
}
