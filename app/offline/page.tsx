import Link from "next/link";
import { RefreshCw, WifiOff } from "lucide-react";

export default function OfflinePage() {
  return (
    <main className="min-h-screen bg-[#071111] text-white">
      <section className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center px-6 py-12 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-[24px] border border-cyan-200/20 bg-cyan-200/10 text-cyan-100">
          <WifiOff size={30} />
        </div>
        <h1 className="mt-6 text-3xl font-black tracking-tight">
          Estás sin conexión
        </h1>
        <p className="mt-3 text-base leading-7 text-slate-300">
          BeachCheck necesita conexión para mostrar condiciones recientes de
          clima, oleaje y reportes locales.
        </p>
        <p className="mt-4 rounded-2xl border border-emerald-300/20 bg-emerald-300/10 p-4 text-sm font-semibold text-emerald-100">
          Reconnect to refresh beach conditions.
        </p>
        <Link
          className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-emerald-300 to-cyan-300 px-5 text-sm font-black text-slate-950"
          href="/"
        >
          <RefreshCw size={17} />
          Intentar de nuevo
        </Link>
      </section>
    </main>
  );
}
