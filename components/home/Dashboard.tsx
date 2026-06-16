"use client";

import Link from "next/link";
import type { WeddingData } from "@/lib/types";
import { formatCurrency, formatDate, getDaysUntil } from "@/lib/format";
import { Card, CardTitle } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Input } from "@/components/ui/Input";
import { SyncPanel } from "@/components/sync/SyncPanel";

const features = [
  {
    href: "/checklist",
    title: "Checklist Pernikahan",
    description: "Pantau persiapan dari awal hingga hari H",
    icon: "✓",
    color: "from-rose-500 to-pink-500",
  },
  {
    href: "/budget",
    title: "Kalkulator Budget",
    description: "Kelola anggaran dan lacak pengeluaran",
    icon: "💰",
    color: "from-amber-500 to-orange-500",
  },
  {
    href: "/tamu",
    title: "Manajemen Tamu",
    description: "Daftar tamu undangan dan konfirmasi kehadiran",
    icon: "👥",
    color: "from-violet-500 to-purple-500",
  },
];

export function Dashboard({ data, onProfileChange }: {
  data: WeddingData;
  onProfileChange: (field: keyof WeddingData["profile"], value: string) => void;
}) {
  const { profile, checklist, budget, guests } = data;

  const completedTasks = checklist.filter((i) => i.completed).length;
  const checklistProgress = checklist.length
    ? Math.round((completedTasks / checklist.length) * 100)
    : 0;

  const totalEstimated = budget.reduce((sum, i) => sum + i.estimated, 0);
  const totalActual = budget.reduce((sum, i) => sum + i.actual, 0);
  const totalPaid = budget.filter((i) => i.paid).reduce((sum, i) => sum + i.actual, 0);

  const confirmedGuests = guests.filter((g) => g.rsvp === "hadir");
  const totalAttendees = confirmedGuests.reduce(
    (sum, g) => sum + 1 + g.plusOne,
    0,
  );

  const daysUntil = getDaysUntil(profile.weddingDate);

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-rose-600 via-rose-700 to-rose-900 px-6 py-10 text-white shadow-lg shadow-rose-200 sm:px-10">
        <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10" />
        <div className="absolute -bottom-12 -left-12 h-48 w-48 rounded-full bg-white/5" />
        <div className="relative space-y-4">
          <p className="text-sm font-medium uppercase tracking-widest text-rose-200">
            Wedding Planner
          </p>
          <h1 className="font-serif text-3xl font-bold sm:text-4xl">
            {profile.coupleNames}
          </h1>
          <div className="flex flex-wrap gap-4 text-rose-100">
            <span>📅 {formatDate(profile.weddingDate)}</span>
            <span>📍 {profile.venue || "Venue belum ditentukan"}</span>
          </div>
          {daysUntil !== null && (
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 backdrop-blur-sm">
              <span className="text-2xl font-bold">
                {daysUntil > 0 ? daysUntil : daysUntil === 0 ? "0" : Math.abs(daysUntil)}
              </span>
              <span className="text-sm text-rose-100">
                {daysUntil > 0
                  ? "hari lagi"
                  : daysUntil === 0
                    ? "Hari ini!"
                    : "hari yang lalu"}
              </span>
            </div>
          )}
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Checklist" value={`${completedTasks}/${checklist.length}`} sub="tugas selesai" />
        <StatCard label="Budget" value={formatCurrency(totalActual)} sub={`dari ${formatCurrency(totalEstimated)}`} />
        <StatCard label="Tamu Hadir" value={String(totalAttendees)} sub={`${confirmedGuests.length} konfirmasi`} />
        <StatCard label="Sudah Dibayar" value={formatCurrency(totalPaid)} sub="total pembayaran" />
      </div>

      <SyncPanel />

      <Card>
        <CardTitle className="mb-4">Profil Pernikahan</CardTitle>
        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            label="Nama Pasangan"
            value={profile.coupleNames}
            onChange={(e) => onProfileChange("coupleNames", e.target.value)}
            placeholder="Contoh: Andi & Sari"
          />
          <Input
            label="Tanggal Pernikahan"
            type="date"
            value={profile.weddingDate}
            onChange={(e) => onProfileChange("weddingDate", e.target.value)}
          />
          <Input
            label="Venue"
            value={profile.venue}
            onChange={(e) => onProfileChange("venue", e.target.value)}
            placeholder="Nama gedung / venue"
          />
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardTitle className="mb-4">Progress Checklist</CardTitle>
          <ProgressBar value={checklistProgress} label="Persiapan pernikahan" />
        </Card>
        <Card>
          <CardTitle className="mb-4">Penggunaan Budget</CardTitle>
          <ProgressBar
            value={totalEstimated ? Math.round((totalActual / totalEstimated) * 100) : 0}
            label="Realisasi vs estimasi"
          />
        </Card>
      </div>

      <section>
        <h2 className="mb-4 font-serif text-2xl font-semibold text-rose-900">
          Fitur Utama
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {features.map((feature) => (
            <Link
              key={feature.href}
              href={feature.href}
              className="group rounded-2xl border border-rose-100 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md hover:shadow-rose-100"
            >
              <div
                className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${feature.color} text-xl text-white shadow-sm`}
              >
                {feature.icon}
              </div>
              <h3 className="font-semibold text-stone-800 group-hover:text-rose-700">
                {feature.title}
              </h3>
              <p className="mt-1 text-sm text-stone-500">{feature.description}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <Card className="!p-5">
      <p className="text-sm text-stone-500">{label}</p>
      <p className="mt-1 font-serif text-2xl font-semibold text-rose-900">{value}</p>
      <p className="mt-0.5 text-xs text-stone-400">{sub}</p>
    </Card>
  );
}
