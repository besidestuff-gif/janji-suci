"use client";

import { useState } from "react";
import { useWeddingData } from "@/hooks/useWeddingData";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/cn";

export function SyncPanel() {
  const {
    weddingId,
    syncStatus,
    syncError,
    connectWedding,
    configured,
  } = useWeddingData();
  const [connectId, setConnectId] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [connectError, setConnectError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!configured) {
    return (
      <Card className="border-amber-200 bg-amber-50/50">
        <CardTitle className="mb-2 text-amber-900">
          Konfigurasi Database Cloud
        </CardTitle>
        <p className="text-sm text-amber-800">
          Supabase belum dikonfigurasi. Salin{" "}
          <code className="rounded bg-amber-100 px-1">.env.example</code> ke{" "}
          <code className="rounded bg-amber-100 px-1">.env.local</code>, isi
          URL dan anon key dari dashboard Supabase, lalu jalankan SQL di{" "}
          <code className="rounded bg-amber-100 px-1">supabase/schema.sql</code>
          .
        </p>
      </Card>
    );
  }

  const shareUrl =
    typeof window !== "undefined" && weddingId
      ? `${window.location.origin}/?wedding=${weddingId}`
      : "";

  async function handleCopy() {
    if (!weddingId) return;
    await navigator.clipboard.writeText(weddingId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleCopyLink() {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleConnect() {
    setConnecting(true);
    setConnectError(null);
    try {
      await connectWedding(connectId);
      setConnectId("");
    } catch (err) {
      setConnectError(
        err instanceof Error ? err.message : "Gagal menghubungkan",
      );
    } finally {
      setConnecting(false);
    }
  }

  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <CardTitle>Sinkronisasi Cloud</CardTitle>
        <StatusBadge status={syncStatus} />
      </div>

      <p className="mb-4 text-sm text-stone-500">
        Data disimpan di Supabase dan diperbarui secara real-time. Gunakan kode
        sinkron di bawah untuk membuka data yang sama di perangkat lain.
      </p>

      {syncError && (
        <p className="mb-4 rounded-xl bg-rose-50 px-4 py-2 text-sm text-rose-700">
          {syncError}
        </p>
      )}

      {weddingId && (
        <div className="mb-4 space-y-3">
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-stone-500">
              Kode Sinkron
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <code className="flex-1 break-all rounded-xl bg-stone-100 px-3 py-2 text-sm text-stone-800">
                {weddingId}
              </code>
              <Button variant="secondary" onClick={handleCopy}>
                {copied ? "Tersalin!" : "Salin"}
              </Button>
            </div>
          </div>
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-stone-500">
              Link Undangan Sinkron
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <code className="flex-1 truncate rounded-xl bg-stone-100 px-3 py-2 text-xs text-stone-600">
                {shareUrl}
              </code>
              <Button variant="secondary" onClick={handleCopyLink}>
                Salin Link
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="border-t border-stone-100 pt-4">
        <p className="mb-3 text-sm font-medium text-stone-700">
          Hubungkan perangkat lain
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Input
            label="Masukkan kode sinkron"
            value={connectId}
            onChange={(e) => setConnectId(e.target.value)}
            placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
            className="flex-1"
          />
          <Button
            onClick={handleConnect}
            disabled={connecting || !connectId.trim()}
            className="shrink-0"
          >
            {connecting ? "Menghubungkan..." : "Hubungkan"}
          </Button>
        </div>
        {connectError && (
          <p className="mt-2 text-sm text-rose-600">{connectError}</p>
        )}
      </div>
    </Card>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string }> = {
    loading: { label: "Memuat", className: "bg-stone-100 text-stone-600" },
    synced: { label: "Real-time aktif", className: "bg-emerald-100 text-emerald-700" },
    saving: { label: "Menyimpan", className: "bg-amber-100 text-amber-700" },
    error: { label: "Error", className: "bg-rose-100 text-rose-700" },
  };
  const config = map[status] ?? map.loading;
  return (
    <span
      className={cn(
        "rounded-full px-3 py-1 text-xs font-medium",
        config.className,
      )}
    >
      {config.label}
    </span>
  );
}
