"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { WeddingData } from "@/lib/types";
import { defaultWeddingData } from "@/lib/defaults";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  createWedding,
  fetchWedding,
  subscribeToWedding,
  updateWedding,
} from "@/lib/supabase/wedding-service";
import {
  clearLegacyLocalData,
  clearWeddingIdFromUrl,
  getStoredWeddingId,
  getWeddingIdFromUrl,
  loadLegacyLocalData,
  setStoredWeddingId,
} from "@/lib/wedding-id";

export type SyncStatus = "loading" | "synced" | "saving" | "error";

type WeddingDataContextValue = {
  data: WeddingData;
  updateData: (updater: (prev: WeddingData) => WeddingData) => void;
  loaded: boolean;
  weddingId: string | null;
  syncStatus: SyncStatus;
  syncError: string | null;
  connectWedding: (id: string) => Promise<void>;
  configured: boolean;
};

const WeddingDataContext = createContext<WeddingDataContextValue | null>(null);

const SAVE_DEBOUNCE_MS = 600;

export function WeddingDataProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [data, setData] = useState<WeddingData>(defaultWeddingData);
  const [loaded, setLoaded] = useState(false);
  const [weddingId, setWeddingId] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("loading");
  const [syncError, setSyncError] = useState<string | null>(null);

  const configured = isSupabaseConfigured();
  const remoteUpdatedAtRef = useRef<string | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingDataRef = useRef<WeddingData | null>(null);
  const skipRemoteUntilRef = useRef(0);

  const persistData = useCallback(
    async (id: string, weddingData: WeddingData) => {
      setSyncStatus("saving");
      try {
        const updatedAt = await updateWedding(id, weddingData);
        remoteUpdatedAtRef.current = updatedAt;
        skipRemoteUntilRef.current = Date.now() + 1500;
        setSyncStatus("synced");
        setSyncError(null);
      } catch (err) {
        setSyncStatus("error");
        setSyncError(
          err instanceof Error ? err.message : "Gagal menyimpan data",
        );
      }
    },
    [],
  );

  const scheduleSave = useCallback(
    (id: string, weddingData: WeddingData) => {
      pendingDataRef.current = weddingData;
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        if (pendingDataRef.current) {
          persistData(id, pendingDataRef.current);
        }
      }, SAVE_DEBOUNCE_MS);
    },
    [persistData],
  );

  const initWedding = useCallback(async (id: string) => {
    setSyncStatus("loading");
    setSyncError(null);
    const row = await fetchWedding(id);
    if (!row) {
      throw new Error(
        "Data pernikahan tidak ditemukan. Periksa kode sinkron.",
      );
    }
    setWeddingId(id);
    setStoredWeddingId(id);
    setData(row.data);
    remoteUpdatedAtRef.current = row.updated_at;
    setSyncStatus("synced");
    setLoaded(true);
    return id;
  }, []);

  const bootstrap = useCallback(async () => {
    if (!configured) {
      setSyncStatus("error");
      setSyncError(
        "Supabase belum dikonfigurasi. Salin .env.example ke .env.local dan isi kredensial project Anda.",
      );
      setLoaded(true);
      return;
    }

    try {
      const urlId = getWeddingIdFromUrl();
      if (urlId) {
        clearWeddingIdFromUrl();
        await initWedding(urlId);
        return;
      }

      const storedId = getStoredWeddingId();
      if (storedId) {
        try {
          await initWedding(storedId);
          return;
        } catch {
          // ID lokal tidak valid, buat wedding baru di bawah
        }
      }

      const legacy = loadLegacyLocalData();
      const row = await createWedding(legacy ?? defaultWeddingData);
      if (legacy) clearLegacyLocalData();

      setWeddingId(row.id);
      setStoredWeddingId(row.id);
      setData(row.data);
      remoteUpdatedAtRef.current = row.updated_at;
      setSyncStatus("synced");
      setLoaded(true);
    } catch (err) {
      setSyncStatus("error");
      setSyncError(err instanceof Error ? err.message : "Gagal memuat data");
      setLoaded(true);
    }
  }, [configured, initWedding]);

  useEffect(() => {
    bootstrap();
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [bootstrap]);

  useEffect(() => {
    if (!weddingId || !configured) return;

    return subscribeToWedding(weddingId, (row) => {
      if (Date.now() < skipRemoteUntilRef.current) return;
      if (
        remoteUpdatedAtRef.current &&
        row.updated_at <= remoteUpdatedAtRef.current
      ) {
        return;
      }
      remoteUpdatedAtRef.current = row.updated_at;
      setData(row.data);
      setSyncStatus("synced");
    });
  }, [weddingId, configured]);

  const updateData = useCallback(
    (updater: (prev: WeddingData) => WeddingData) => {
      setData((prev) => {
        const next = updater(prev);
        if (weddingId && configured) {
          scheduleSave(weddingId, next);
        }
        return next;
      });
    },
    [weddingId, configured, scheduleSave],
  );

  const connectWedding = useCallback(
    async (id: string) => {
      const trimmed = id.trim();
      if (!trimmed) throw new Error("Kode sinkron wajib diisi");
      await initWedding(trimmed);
    },
    [initWedding],
  );

  return (
    <WeddingDataContext.Provider
      value={{
        data,
        updateData,
        loaded,
        weddingId,
        syncStatus,
        syncError,
        connectWedding,
        configured,
      }}
    >
      {children}
    </WeddingDataContext.Provider>
  );
}

export function useWeddingData() {
  const ctx = useContext(WeddingDataContext);
  if (!ctx) {
    throw new Error(
      "useWeddingData harus dipakai di dalam WeddingDataProvider",
    );
  }
  return ctx;
}
