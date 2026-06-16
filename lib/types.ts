export type RsvpStatus = "menunggu" | "hadir" | "tidak_hadir";

export type GuestSide =
  | "keluarga_pria"
  | "keluarga_wanita"
  | "teman"
  | "kolega"
  | "lainnya";

export interface WeddingProfile {
  coupleNames: string;
  weddingDate: string;
  venue: string;
}

export interface ChecklistItem {
  id: string;
  title: string;
  category: string;
  completed: boolean;
  dueDate?: string;
  notes?: string;
}

export interface BudgetItem {
  id: string;
  category: string;
  name: string;
  estimated: number;
  actual: number;
  paid: boolean;
}

export interface Guest {
  id: string;
  name: string;
  phone: string;
  email: string;
  side: GuestSide;
  rsvp: RsvpStatus;
  plusOne: number;
  tableNumber: string;
  notes: string;
}

export interface WeddingData {
  profile: WeddingProfile;
  checklist: ChecklistItem[];
  budget: BudgetItem[];
  guests: Guest[];
}
