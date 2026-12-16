import Link from "next/link";
import { Suspense } from "react";
import { GenerateWrappedForm } from "@/components/generate-wrapped-form";
import { RankingList } from "@/components/ranking-list";
import { WRAPPED_YEAR } from "@/lib/config";
import { getMostViewed } from "@/lib/ranking";

async function MostViewed() {
  let entries;
  try {
    entries = await getMostViewed();
  } catch {
    return <p className="mt-4" role="status">Não foi possível carregar os mais vistos agora. Tente novamente pelo ranking</p>;
  }
  return <RankingList entries={entries} metric="views" />;
}

export default function Home() {
  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">Minha retrospectiva do GitHub</h1>
      <p className="mt-4">Gere sua retrospectiva de {WRAPPED_YEAR} com os dados públicos do GitHub</p>
      <GenerateWrappedForm />
      <section className="mt-10" aria-labelledby="home-most-viewed-title">
        <h2 id="home-most-viewed-title" className="text-2xl font-bold">Retrospectivas mais vistas</h2>
        <Suspense fallback={<p className="mt-4" role="status">Carregando os mais vistos…</p>}>
          <MostViewed />
        </Suspense>
        <Link href="/ranking" className="mt-6 inline-block underline">
          Ver ranking completo →
        </Link>
      </section>
    </main>
  );
}
