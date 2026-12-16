import Link from "next/link";
import { Suspense } from "react";
import { GenerateWrappedForm } from "@/components/generate-wrapped-form";
import { RankingList } from "@/components/ranking-list";
import { getMostViewed } from "@/lib/ranking";
import { WRAPPED_YEAR } from "@/lib/config";

const chapters = ["Seus números", "Suas linguagens", "Repo destaque", "Seu ritmo", "Seu resumo"];

async function MostViewed() {
  let entries;
  try {
    entries = await getMostViewed();
  } catch {
    return <p className="hero-description" role="status">Não foi possível carregar os mais vistos agora. Tente novamente pelo ranking</p>;
  }
  return <RankingList entries={entries} metric="views" appearance="home" />;
}

export default function Home() {
  return (
    <main>
      <section className="hero" aria-labelledby="hero-title">
        <div>
          <p className="eyebrow">● RETROSPECTIVA {WRAPPED_YEAR}</p>
          <h1 id="hero-title">Você escreveu código.<br />Agora veja a <span>sua história.</span></h1>
          <p className="hero-description">Repositórios, linguagens e descobertas. Transforme seu perfil do GitHub em uma retrospectiva feita para compartilhar.</p>
          <GenerateWrappedForm />
        </div>
        <div className="story-preview" aria-label="Prévia ilustrativa da retrospectiva">
          <div className="preview-top"><span>GITHUB WRAPPED</span><span>{WRAPPED_YEAR} ↗</span></div>
          <div className="preview-art" aria-hidden="true"><span className="art-ring ring-one" /><span className="art-ring ring-two" /><span className="art-ring ring-three" /><span className="art-star">✳</span></div>
          <p className="preview-title">Um ano.<br />Muitas versões<br />de você.</p>
          <div className="preview-bottom"><span>SEU PRÓXIMO CAPÍTULO</span><span aria-hidden="true">→</span></div>
          <div className="preview-progress" aria-hidden="true">{chapters.map((chapter, index) => <span key={chapter} className={index === 0 ? "active" : ""} />)}</div>
        </div>
      </section>
      <div className="home-lower">
      <section className="chapters" aria-labelledby="chapters-title">
        <p className="eyebrow">O QUE VOCÊ VAI VER</p>
        <h2 id="chapters-title">Cinco capítulos.<br />Sua retrospectiva.</h2>
        <ol>{chapters.map((chapter, index) => <li key={chapter}><span>0{index + 1}</span>{chapter}</li>)}</ol>
      </section>
      <section className="popular-section" aria-labelledby="popular-title">
        <div className="section-heading"><div><p className="eyebrow">COMUNIDADE</p><h2 id="popular-title">Retrospectivas mais vistas</h2></div><Link href="/ranking" className="text-link">Ver todas ↗</Link></div>
        <Suspense fallback={<p className="hero-description" role="status">Carregando os mais vistos…</p>}><MostViewed /></Suspense>
      </section>
      </div>
    </main>
  );
}
