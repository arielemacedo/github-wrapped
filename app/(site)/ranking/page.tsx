import Link from "next/link";
import { Suspense } from "react";
import { getMostReacted, getMostViewed } from "@/lib/ranking";
import { RankingList } from "@/components/ranking-list";
import { WRAPPED_YEAR } from "@/lib/config";

async function MostViewed() {
  const entries = await getMostViewed();
  return <RankingList entries={entries} metric="views" />;
}

async function MostReacted() {
  const entries = await getMostReacted();
  return <RankingList entries={entries} metric="reactions" />;
}

export default function Ranking() {
  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">Ranking</h1>
      <p className="mt-4">Os dez Wrappeds mais vistos e mais reagidos de {WRAPPED_YEAR}</p>
      <p className="mt-2 text-sm">Empates seguem a ordem alfabética dos usuários</p>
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
