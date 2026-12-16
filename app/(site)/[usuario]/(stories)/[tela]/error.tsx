"use client";

import Link from "next/link";

export default function ChapterError({ retry }: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <main className="route-page state-page" data-story-error>
      <h1 className="text-3xl font-bold">Não foi possível carregar o capítulo</h1>
      <p className="mt-4" role="alert">Pode ser uma falha temporária. Aguarde um pouco e tente novamente.</p>
      <div className="mt-6 flex flex-wrap gap-6">
        <button type="button" className="cursor-pointer underline" onClick={() => retry()}>
          Tentar de novo
        </button>
        <Link href="/" className="underline">← Voltar ao início</Link>
      </div>
    </main>
  );
}
