import { Navbar } from "./Navbar";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-col bg-gradient-to-b from-rose-50/50 via-stone-50 to-amber-50/30">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>
      <footer className="border-t border-rose-100/60 bg-white/60 py-6 text-center text-sm text-stone-500">
        <p>Janji Suci — Perencanaan pernikahan impian Anda</p>
      </footer>
    </div>
  );
}
