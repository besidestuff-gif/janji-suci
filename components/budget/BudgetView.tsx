"use client";

import { useMemo, useState } from "react";
import type { BudgetItem } from "@/lib/types";
import { formatCurrency, generateId } from "@/lib/format";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { cn } from "@/lib/cn";

export function BudgetView({
  items,
  onChange,
}: {
  items: BudgetItem[];
  onChange: (items: BudgetItem[]) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    category: "",
    name: "",
    estimated: "",
  });

  const totalEstimated = items.reduce((s, i) => s + i.estimated, 0);
  const totalActual = items.reduce((s, i) => s + i.actual, 0);
  const totalPaid = items.filter((i) => i.paid).reduce((s, i) => s + i.actual, 0);
  const remaining = totalEstimated - totalActual;

  const byCategory = useMemo(() => {
    const map = new Map<string, { estimated: number; actual: number }>();
    for (const item of items) {
      const curr = map.get(item.category) ?? { estimated: 0, actual: 0 };
      curr.estimated += item.estimated;
      curr.actual += item.actual;
      map.set(item.category, curr);
    }
    return [...map.entries()].sort((a, b) => b[1].estimated - a[1].estimated);
  }, [items]);

  function updateItem(id: string, patch: Partial<BudgetItem>) {
    onChange(items.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  }

  function removeItem(id: string) {
    onChange(items.filter((i) => i.id !== id));
  }

  function addItem() {
    if (!form.name.trim()) return;
    onChange([
      ...items,
      {
        id: generateId(),
        category: form.category.trim() || "Lainnya",
        name: form.name.trim(),
        estimated: Number(form.estimated) || 0,
        actual: 0,
        paid: false,
      },
    ]);
    setForm({ category: "", name: "", estimated: "" });
    setShowForm(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-rose-900">
            Kalkulator Budget
          </h1>
          <p className="mt-1 text-stone-500">
            Kelola estimasi dan realisasi anggaran pernikahan
          </p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? "Batal" : "+ Tambah Item"}
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard label="Total Estimasi" value={formatCurrency(totalEstimated)} />
        <SummaryCard label="Total Realisasi" value={formatCurrency(totalActual)} accent />
        <SummaryCard label="Sudah Dibayar" value={formatCurrency(totalPaid)} />
        <SummaryCard
          label="Sisa Anggaran"
          value={formatCurrency(remaining)}
          warn={remaining < 0}
        />
      </div>

      <Card>
        <ProgressBar
          value={totalEstimated ? Math.min(100, Math.round((totalActual / totalEstimated) * 100)) : 0}
          label="Penggunaan anggaran"
        />
      </Card>

      {showForm && (
        <Card>
          <CardTitle className="mb-4">Item Budget Baru</CardTitle>
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Kategori"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              placeholder="Katering"
            />
            <Input
              label="Nama item"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Prasmanan 300 pax"
            />
            <Input
              label="Estimasi (Rp)"
              type="number"
              value={form.estimated}
              onChange={(e) => setForm({ ...form, estimated: e.target.value })}
              placeholder="50000000"
            />
          </div>
          <div className="mt-4">
            <Button onClick={addItem}>Simpan Item</Button>
          </div>
        </Card>
      )}

      <Card className="overflow-x-auto">
        <CardTitle className="mb-4">Detail Budget</CardTitle>
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-stone-100 text-stone-500">
              <th className="pb-3 pr-4 font-medium">Item</th>
              <th className="pb-3 pr-4 font-medium">Estimasi</th>
              <th className="pb-3 pr-4 font-medium">Realisasi</th>
              <th className="pb-3 pr-4 font-medium">Status</th>
              <th className="pb-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-b border-stone-50">
                <td className="py-3 pr-4">
                  <p className="font-medium text-stone-800">{item.name}</p>
                  <p className="text-xs text-stone-400">{item.category}</p>
                </td>
                <td className="py-3 pr-4 text-stone-600">
                  {formatCurrency(item.estimated)}
                </td>
                <td className="py-3 pr-4">
                  <input
                    type="number"
                    value={item.actual || ""}
                    onChange={(e) =>
                      updateItem(item.id, { actual: Number(e.target.value) || 0 })
                    }
                    className="w-32 rounded-lg border border-stone-200 px-2 py-1 text-sm outline-none focus:border-rose-300"
                    placeholder="0"
                  />
                </td>
                <td className="py-3 pr-4">
                  <button
                    onClick={() => updateItem(item.id, { paid: !item.paid })}
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-medium",
                      item.paid
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-stone-100 text-stone-600",
                    )}
                  >
                    {item.paid ? "Lunas" : "Belum"}
                  </button>
                </td>
                <td className="py-3">
                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-xs text-stone-400 hover:text-rose-600"
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card>
        <CardTitle className="mb-4">Ringkasan per Kategori</CardTitle>
        <div className="space-y-4">
          {byCategory.map(([category, totals]) => (
            <div key={category}>
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-medium text-stone-700">{category}</span>
                <span className="text-stone-500">
                  {formatCurrency(totals.actual)} / {formatCurrency(totals.estimated)}
                </span>
              </div>
              <ProgressBar
                value={
                  totals.estimated
                    ? Math.min(100, Math.round((totals.actual / totals.estimated) * 100))
                    : 0
                }
              />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  accent,
  warn,
}: {
  label: string;
  value: string;
  accent?: boolean;
  warn?: boolean;
}) {
  return (
    <Card className="!p-5">
      <p className="text-sm text-stone-500">{label}</p>
      <p
        className={cn(
          "mt-1 font-serif text-xl font-semibold sm:text-2xl",
          warn ? "text-rose-600" : accent ? "text-amber-700" : "text-rose-900",
        )}
      >
        {value}
      </p>
    </Card>
  );
}
