import type { GuestSide, RsvpStatus } from "./types";

export const guestSideLabels: Record<GuestSide, string> = {
  keluarga_pria: "Keluarga Pengantin Pria",
  keluarga_wanita: "Keluarga Pengantin Wanita",
  teman: "Teman",
  kolega: "Kolega",
  lainnya: "Lainnya",
};

export const rsvpLabels: Record<RsvpStatus, string> = {
  menunggu: "Menunggu",
  hadir: "Hadir",
  tidak_hadir: "Tidak Hadir",
};

export const rsvpColors: Record<RsvpStatus, string> = {
  menunggu: "bg-amber-100 text-amber-800",
  hadir: "bg-emerald-100 text-emerald-800",
  tidak_hadir: "bg-rose-100 text-rose-800",
};
