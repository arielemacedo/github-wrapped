"use client";

import Link from "next/link";

export default function RankingError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="route-page state-page">
      <h1 className="text-3xl font-bold">Não foi possível carregar o ranking</h1>
      <p className="mt-4" role="alert">Tente novamente em alguns instantes</p>
      <button type="button" onClick={() => retry()} className="mt-4 underline">Tentar de novo</button>
      <Link href="/" className="ml-6 underline">Voltar ao início</Link>
    </main>
  );
}
