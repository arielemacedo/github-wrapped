"use client";

import Link from "next/link";

export default function SiteError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="route-page state-page">
      <h1 className="text-3xl font-bold">Não foi possível concluir a consulta</h1>
      <p className="mt-4" role="alert">O GitHub pode estar indisponível ou com o limite de consultas atingido. Aguarde um pouco antes de tentar novamente.</p>
      <div className="mt-6 flex flex-wrap gap-6">
        <button type="button" className="cursor-pointer underline" onClick={() => retry()}>Tentar de novo</button>
        <Link href="/" className="underline">← Voltar ao início</Link>
      </div>
    </main>
  );
}
