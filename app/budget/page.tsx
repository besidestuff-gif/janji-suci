"use client";

import { BudgetView } from "@/components/budget/BudgetView";
import { useWeddingData } from "@/hooks/useWeddingData";

export default function BudgetPage() {
  const { data, updateData, loaded } = useWeddingData();

  if (!loaded) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-stone-400">
        Memuat...
      </div>
    );
  }

  return (
    <BudgetView
      items={data.budget}
      onChange={(budget) => updateData((prev) => ({ ...prev, budget }))}
    />
  );
}
