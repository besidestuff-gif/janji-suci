import type { WeddingData } from "@/lib/types";
import { parseWeddingData } from "@/lib/parse-wedding-data";
import { getSupabase } from "./client";

export type WeddingRow = {
  id: string;
  data: WeddingData;
  updated_at: string;
};

export async function fetchWedding(id: string): Promise<WeddingRow | null> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("weddings")
    .select("id, data, updated_at")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return {
    id: data.id,
    data: parseWeddingData(data.data),
    updated_at: data.updated_at,
  };
}

export async function createWedding(
  initialData: WeddingData,
): Promise<WeddingRow> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("weddings")
    .insert({ data: initialData })
    .select("id, data, updated_at")
    .single();

  if (error) throw error;

  return {
    id: data.id,
    data: parseWeddingData(data.data),
    updated_at: data.updated_at,
  };
}

export async function updateWedding(
  id: string,
  weddingData: WeddingData,
): Promise<string> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("weddings")
    .update({ data: weddingData })
    .eq("id", id)
    .select("updated_at")
    .single();

  if (error) throw error;
  return data.updated_at;
}

export function subscribeToWedding(
  id: string,
  onUpdate: (row: WeddingRow) => void,
): () => void {
  const supabase = getSupabase();

  const channel = supabase
    .channel(`wedding:${id}`)
    .on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "weddings",
        filter: `id=eq.${id}`,
      },
      (payload) => {
        const row = payload.new as {
          id: string;
          data: unknown;
          updated_at: string;
        };
        onUpdate({
          id: row.id,
          data: parseWeddingData(row.data),
          updated_at: row.updated_at,
        });
      },
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
