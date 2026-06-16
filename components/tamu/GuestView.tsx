"use client";

import { useMemo, useState } from "react";
import type { Guest, GuestSide, RsvpStatus } from "@/lib/types";
import { generateId } from "@/lib/format";
import { guestSideLabels, rsvpColors, rsvpLabels } from "@/lib/labels";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { cn } from "@/lib/cn";

const emptyGuest = (): Omit<Guest, "id"> => ({
  name: "",
  phone: "",
  email: "",
  side: "teman",
  rsvp: "menunggu",
  plusOne: 0,
  tableNumber: "",
  notes: "",
});

export function GuestView({
  guests,
  onChange,
}: {
  guests: Guest[];
  onChange: (guests: Guest[]) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyGuest());
  const [search, setSearch] = useState("");
  const [rsvpFilter, setRsvpFilter] = useState<RsvpStatus | "all">("all");

  const stats = useMemo(() => {
    const hadir = guests.filter((g) => g.rsvp === "hadir");
    const menunggu = guests.filter((g) => g.rsvp === "menunggu");
    const tidak = guests.filter((g) => g.rsvp === "tidak_hadir");
    const totalAttendees = hadir.reduce((s, g) => s + 1 + g.plusOne, 0);
    return {
      total: guests.length,
      hadir: hadir.length,
      menunggu: menunggu.length,
      tidak: tidak.length,
      totalAttendees,
    };
  }, [guests]);

  const filtered = guests.filter((g) => {
    const matchSearch =
      !search ||
      g.name.toLowerCase().includes(search.toLowerCase()) ||
      g.phone.includes(search);
    const matchRsvp = rsvpFilter === "all" || g.rsvp === rsvpFilter;
    return matchSearch && matchRsvp;
  });

  function addGuest() {
    if (!form.name.trim()) return;
    onChange([...guests, { ...form, id: generateId() }]);
    setForm(emptyGuest());
    setShowForm(false);
  }

  function updateGuest(id: string, patch: Partial<Guest>) {
    onChange(guests.map((g) => (g.id === id ? { ...g, ...patch } : g)));
  }

  function removeGuest(id: string) {
    onChange(guests.filter((g) => g.id !== id));
  }

  const sideOptions = Object.entries(guestSideLabels).map(([value, label]) => ({
    value,
    label,
  }));

  const rsvpOptions = Object.entries(rsvpLabels).map(([value, label]) => ({
    value,
    label,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-rose-900">
            Manajemen Tamu Undangan
          </h1>
          <p className="mt-1 text-stone-500">
            Kelola daftar tamu dan konfirmasi kehadiran (RSVP)
          </p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? "Batal" : "+ Tambah Tamu"}
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Total Tamu" value={stats.total} />
        <StatCard label="Hadir" value={stats.hadir} color="emerald" />
        <StatCard label="Menunggu" value={stats.menunggu} color="amber" />
        <StatCard label="Tidak Hadir" value={stats.tidak} color="rose" />
        <StatCard label="Total Kehadiran" value={stats.totalAttendees} sub="termasuk plus one" />
      </div>

      {showForm && (
        <Card>
          <CardTitle className="mb-4">Tamu Baru</CardTitle>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Input
              label="Nama"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Nama lengkap"
            />
            <Input
              label="No. Telepon"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="08xxxxxxxxxx"
            />
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="email@example.com"
            />
            <Select
              label="Kelompok"
              value={form.side}
              onChange={(e) => setForm({ ...form, side: e.target.value as GuestSide })}
              options={sideOptions}
            />
            <Select
              label="RSVP"
              value={form.rsvp}
              onChange={(e) => setForm({ ...form, rsvp: e.target.value as RsvpStatus })}
              options={rsvpOptions}
            />
            <Input
              label="Plus One"
              type="number"
              min={0}
              value={form.plusOne}
              onChange={(e) => setForm({ ...form, plusOne: Number(e.target.value) || 0 })}
            />
            <Input
              label="No. Meja"
              value={form.tableNumber}
              onChange={(e) => setForm({ ...form, tableNumber: e.target.value })}
              placeholder="A1"
            />
            <Input
              label="Catatan"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Vegetarian, dll."
              className="sm:col-span-2"
            />
          </div>
          <div className="mt-4">
            <Button onClick={addGuest}>Simpan Tamu</Button>
          </div>
        </Card>
      )}

      <Card>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Input
            placeholder="Cari nama atau telepon..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1"
          />
          <div className="flex flex-wrap gap-2">
            {(["all", "hadir", "menunggu", "tidak_hadir"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setRsvpFilter(f)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                  rsvpFilter === f
                    ? "bg-rose-600 text-white"
                    : "bg-stone-100 text-stone-600 hover:bg-rose-50",
                )}
              >
                {f === "all" ? "Semua" : rsvpLabels[f]}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-stone-100 text-stone-500">
                <th className="pb-3 pr-4 font-medium">Nama</th>
                <th className="pb-3 pr-4 font-medium">Kontak</th>
                <th className="pb-3 pr-4 font-medium">Kelompok</th>
                <th className="pb-3 pr-4 font-medium">RSVP</th>
                <th className="pb-3 pr-4 font-medium">+1</th>
                <th className="pb-3 pr-4 font-medium">Meja</th>
                <th className="pb-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-stone-400">
                    Belum ada tamu. Tambahkan tamu undangan Anda.
                  </td>
                </tr>
              ) : (
                filtered.map((guest) => (
                  <tr key={guest.id} className="border-b border-stone-50">
                    <td className="py-3 pr-4">
                      <p className="font-medium text-stone-800">{guest.name}</p>
                      {guest.notes && (
                        <p className="text-xs text-stone-400">{guest.notes}</p>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-stone-600">
                      <p>{guest.phone || "-"}</p>
                      <p className="text-xs text-stone-400">{guest.email || ""}</p>
                    </td>
                    <td className="py-3 pr-4 text-xs text-stone-500">
                      {guestSideLabels[guest.side]}
                    </td>
                    <td className="py-3 pr-4">
                      <select
                        value={guest.rsvp}
                        onChange={(e) =>
                          updateGuest(guest.id, { rsvp: e.target.value as RsvpStatus })
                        }
                        className={cn(
                          "rounded-full border-0 px-3 py-1 text-xs font-medium outline-none",
                          rsvpColors[guest.rsvp],
                        )}
                      >
                        {rsvpOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 pr-4">
                      <input
                        type="number"
                        min={0}
                        value={guest.plusOne}
                        onChange={(e) =>
                          updateGuest(guest.id, {
                            plusOne: Number(e.target.value) || 0,
                          })
                        }
                        className="w-14 rounded-lg border border-stone-200 px-2 py-1 text-center text-sm outline-none focus:border-rose-300"
                      />
                    </td>
                    <td className="py-3 pr-4">
                      <input
                        value={guest.tableNumber}
                        onChange={(e) =>
                          updateGuest(guest.id, { tableNumber: e.target.value })
                        }
                        className="w-16 rounded-lg border border-stone-200 px-2 py-1 text-sm outline-none focus:border-rose-300"
                        placeholder="-"
                      />
                    </td>
                    <td className="py-3">
                      <button
                        onClick={() => removeGuest(guest.id)}
                        className="text-xs text-stone-400 hover:text-rose-600"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  color,
}: {
  label: string;
  value: number;
  sub?: string;
  color?: "emerald" | "amber" | "rose";
}) {
  const colors = {
    emerald: "text-emerald-700",
    amber: "text-amber-700",
    rose: "text-rose-600",
  };
  return (
    <Card className="!p-5">
      <p className="text-sm text-stone-500">{label}</p>
      <p
        className={cn(
          "mt-1 font-serif text-2xl font-semibold",
          color ? colors[color] : "text-rose-900",
        )}
      >
        {value}
      </p>
      {sub && <p className="text-xs text-stone-400">{sub}</p>}
    </Card>
  );
}
