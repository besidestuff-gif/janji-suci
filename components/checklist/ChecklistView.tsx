"use client";

import { useMemo, useState } from "react";
import type { ChecklistItem } from "@/lib/types";
import { generateId } from "@/lib/format";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { cn } from "@/lib/cn";

export function ChecklistView({
  items,
  onChange,
}: {
  items: ChecklistItem[];
  onChange: (items: ChecklistItem[]) => void;
}) {
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [filter, setFilter] = useState<"all" | "pending" | "done">("all");

  const categories = useMemo(() => {
    const cats = [...new Set(items.map((i) => i.category))];
    return cats.sort();
  }, [items]);

  const filtered = items.filter((item) => {
    if (filter === "pending") return !item.completed;
    if (filter === "done") return item.completed;
    return true;
  });

  const grouped = useMemo(() => {
    const map = new Map<string, ChecklistItem[]>();
    for (const item of filtered) {
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    }
    return map;
  }, [filtered]);

  const completed = items.filter((i) => i.completed).length;
  const progress = items.length ? Math.round((completed / items.length) * 100) : 0;

  function toggle(id: string) {
    onChange(
      items.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      ),
    );
  }

  function remove(id: string) {
    onChange(items.filter((item) => item.id !== id));
  }

  function addItem() {
    if (!newTitle.trim()) return;
    onChange([
      ...items,
      {
        id: generateId(),
        title: newTitle.trim(),
        category: newCategory.trim() || "Lainnya",
        completed: false,
      },
    ]);
    setNewTitle("");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-rose-900">
          Checklist Pernikahan
        </h1>
        <p className="mt-1 text-stone-500">
          Pantau setiap persiapan menuju hari bahagia Anda
        </p>
      </div>

      <Card>
        <ProgressBar value={progress} label={`${completed} dari ${items.length} selesai`} />
        <div className="mt-4 flex flex-wrap gap-2">
          {(["all", "pending", "done"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                filter === f
                  ? "bg-rose-600 text-white"
                  : "bg-stone-100 text-stone-600 hover:bg-rose-50",
              )}
            >
              {f === "all" ? "Semua" : f === "pending" ? "Belum Selesai" : "Selesai"}
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <CardTitle className="mb-4">Tambah Tugas Baru</CardTitle>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Input
            label="Nama tugas"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Contoh: Pesan wedding cake"
            className="flex-1"
            onKeyDown={(e) => e.key === "Enter" && addItem()}
          />
          <Input
            label="Kategori"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="Vendor"
            list="category-suggestions"
            className="sm:w-48"
          />
          <datalist id="category-suggestions">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <Button onClick={addItem} className="shrink-0">
            + Tambah
          </Button>
        </div>
      </Card>

      <div className="space-y-6">
        {[...grouped.entries()].map(([category, categoryItems]) => (
          <Card key={category}>
            <CardTitle className="mb-4">{category}</CardTitle>
            <ul className="space-y-2">
              {categoryItems.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-3 rounded-xl border border-stone-100 px-4 py-3 transition-colors hover:bg-rose-50/50"
                >
                  <button
                    onClick={() => toggle(item.id)}
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                      item.completed
                        ? "border-rose-500 bg-rose-500 text-white"
                        : "border-stone-300 hover:border-rose-400",
                    )}
                    aria-label={item.completed ? "Tandai belum selesai" : "Tandai selesai"}
                  >
                    {item.completed && "✓"}
                  </button>
                  <span
                    className={cn(
                      "flex-1 text-sm",
                      item.completed && "text-stone-400 line-through",
                    )}
                  >
                    {item.title}
                  </span>
                  <button
                    onClick={() => remove(item.id)}
                    className="rounded-lg px-2 py-1 text-xs text-stone-400 hover:bg-rose-100 hover:text-rose-600"
                  >
                    Hapus
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}
