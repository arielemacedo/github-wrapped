import Link from "next/link";
import { Suspense } from "react";
import { getMostReacted, getMostViewed } from "@/lib/ranking";
import { RankingList } from "@/components/ranking-list";
import { WRAPPED_YEAR } from "@/lib/config";

async function MostViewed() {
  const entries = await getMostViewed();
  return <RankingList entries={entries} metric="views" appearance="home" />;
}

async function MostReacted() {
  const entries = await getMostReacted();
  return <RankingList entries={entries} metric="reactions" appearance="home" />;
}

export default function Ranking() {
  return (
    <main className="route-page ranking-page">
      <p className="eyebrow">Comunidade · {WRAPPED_YEAR}</p>
      <h1>Retrospectivas em destaque</h1>
      <p className="page-description">Os dez Wrappeds mais vistos e mais reagidos de {WRAPPED_YEAR}</p>
      <div className="ranking-grid">
      <section className="ranking-panel" aria-labelledby="most-viewed-title">
        <h2 id="most-viewed-title" className="text-xl font-bold">Mais vistos</h2>
        <Suspense fallback={<p className="mt-2" role="status">Carregando os mais vistos…</p>}>
          <MostViewed />
        </Suspense>
      </section>
      <section className="ranking-panel" aria-labelledby="most-reacted-title">
        <h2 id="most-reacted-title" className="text-xl font-bold">Mais reagidos</h2>
        <Suspense fallback={<p className="mt-2" role="status">Carregando os mais reagidos…</p>}>
          <MostReacted />
        </Suspense>
      </section>
      </div>
      <p className="page-caption">Empates seguem a ordem alfabética dos usuários</p>
      <Link href="/" className="back-link">
        ← Voltar ao início
      </Link>
    </main>
  );
}
