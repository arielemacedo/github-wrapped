import Link from "next/link";
import { Suspense } from "react";

function MostViewed() {
  return <p className="mt-2">Os Wrappeds com mais visualizações aparecerão aqui.</p>;
}

function MostReacted() {
  return <p className="mt-2">Os Wrappeds com mais reações aparecerão aqui.</p>;
}

export default function Ranking() {
  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">Ranking</h1>
      <p className="mt-4">Aqui aparecerão os Wrappeds mais vistos e mais reagidos.</p>
      <section className="mt-8" aria-labelledby="most-viewed-title">
        <h2 id="most-viewed-title" className="text-xl font-bold">Mais vistos</h2>
        <Suspense fallback={<p className="mt-2" role="status">Carregando os mais vistos…</p>}>
          <MostViewed />
        </Suspense>
      </section>
      <section className="mt-8" aria-labelledby="most-reacted-title">
        <h2 id="most-reacted-title" className="text-xl font-bold">Mais reagidos</h2>
        <Suspense fallback={<p className="mt-2" role="status">Carregando os mais reagidos…</p>}>
          <MostReacted />
        </Suspense>
      </section>
      <Link href="/" className="mt-6 inline-block underline">
        ← Voltar ao início
      </Link>
    </main>
  );
}
