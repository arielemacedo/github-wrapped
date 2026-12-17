"use client";

import Link from "next/link";

export default function UserError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="route-page state-page">
      <h1 className="text-3xl font-bold">Não foi possível carregar a retrospectiva</h1>
      <p className="mt-4" role="alert">Pode ser uma falha temporária no GitHub ou no banco, ou o limite de consultas da API. Aguarde um pouco e tente novamente.</p>
      <div className="mt-6 flex flex-wrap gap-6">
        <button type="button" className="cursor-pointer underline" onClick={() => retry()}>Tentar de novo</button>
        <Link href="/" className="underline">← Voltar ao início</Link>
      </div>
    </main>
  );
}
