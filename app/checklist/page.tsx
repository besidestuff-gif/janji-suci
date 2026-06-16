"use client";

import { ChecklistView } from "@/components/checklist/ChecklistView";
import { useWeddingData } from "@/hooks/useWeddingData";

export default function ChecklistPage() {
  const { data, updateData, loaded } = useWeddingData();

  if (!loaded) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-stone-400">
        Memuat...
      </div>
    );
  }

  return (
    <ChecklistView
      items={data.checklist}
      onChange={(checklist) => updateData((prev) => ({ ...prev, checklist }))}
    />
  );
}
