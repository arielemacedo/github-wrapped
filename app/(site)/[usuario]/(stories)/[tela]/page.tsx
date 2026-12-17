import Link from "next/link";
import { notFound } from "next/navigation";
import { chapters } from "@/lib/chapters";
import { WRAPPED_YEAR } from "@/lib/config";
import { getWrapped } from "@/lib/wrapped";
import { WrappedSummary } from "@/components/wrapped-summary";
import { WrappedReactions } from "@/components/wrapped-reactions";

export default async function StoryPage({ params }: {
  params: Promise<{ usuario: string; tela: string }>;
}) {
  const { usuario, tela } = await params;
  const currentIndex = chapters.indexOf(tela);
  if (currentIndex === -1) notFound();
  const wrapped = await getWrapped(usuario, WRAPPED_YEAR);
  if (!wrapped) notFound();
  const { profile, repositories, rhythm } = wrapped.data;
  const featured = repositories.featuredRepository;
  const base = `/${encodeURIComponent(wrapped.username)}`;
  const titles: Record<string, string> = {
    numeros: "Seu GitHub em números", linguagens: "As linguagens que você usa",
    destaque: "Um projeto em destaque", ritmo: "Seu ritmo de atividade", resumo: "Sua retrospectiva",
  };

  const ornaments: Record<string, string[]> = {
    numeros: ["+", "☆", "#", "+"],
    linguagens: ["{ }", "</>", ";", "( )"],
    destaque: ["✦", "☆", "✧", "✧"],
    ritmo: ["∿", "↗", "∿", "∿"],
    resumo: ["✧", "✦", "☆", "✧"],
  };

  return (
    <main key={tela} className={`story-content story-${tela}`}>
      <div className={`story-ornaments ornaments-${tela}`} aria-hidden="true">
        {ornaments[tela].map((symbol, index) => (
          <span key={index} className={`ornament-${index + 1}`}>{symbol}</span>
        ))}
      </div>
      <header className="story-heading">
        {tela === "resumo" && (
          <Link href={`${base}/numeros`} scroll={false} className="story-replay" aria-label="Ver retrospectiva novamente" title="Ver novamente">
            <span aria-hidden="true">↻</span>
          </Link>
        )}
        <p className="story-context">@{wrapped.username} <span>·</span> {wrapped.year}</p>
        <h1>{titles[tela]}</h1>
      </header>
      {tela === "numeros" ? (
        <section aria-label="Números da retrospectiva" className="chapter-panel numbers-panel">
          <dl className="metric-grid">
            <div><dt>Repositórios públicos</dt><dd>{repositories.publicRepositories.toLocaleString("pt-BR")}</dd></div>
            <div><dt>Seguidores</dt><dd>{profile.followers.toLocaleString("pt-BR")}</dd></div>
            <div><dt>Estrelas recebidas</dt><dd>{repositories.totalStars.toLocaleString("pt-BR")}</dd></div>
          </dl>
          <p className="panel-caption">Um retrato do seu perfil no momento da geração</p>
        </section>
      ) : tela === "linguagens" ? (
        <section aria-label="Ranking de linguagens" className="chapter-panel languages-panel">
          <p className="panel-description">As cinco principais, por quantidade de repositórios</p>
          {repositories.topLanguages.length ? (
            <ol className="language-list">
              {repositories.topLanguages.map((language, index) => (
                <li key={language.name}>
                  <div className="language-row"><span className="list-position">{String(index + 1).padStart(2, "0")}</span><strong>{language.name}</strong><span>{language.repositories} {language.repositories === 1 ? "repositório" : "repositórios"}</span></div>
                  <div className="language-track" aria-hidden="true"><span style={{ width: `${language.repositories / repositories.topLanguages[0].repositories * 100}%` }} /></div>
                </li>
              ))}
            </ol>
          ) : <p className="empty-copy">Nenhuma linguagem identificada nos repositórios públicos</p>}
        </section>
      ) : tela === "destaque" ? (
        <section aria-label="Repositório destaque" className="chapter-panel featured-panel">
          {featured ? (
            <>
              <div className="featured-top"><span>Repositório com mais estrelas</span><span className="star-total">☆ {featured.stargazers_count.toLocaleString("pt-BR")}</span></div>
              <h2>{featured.name}</h2>
              <p className="featured-description">{featured.description || "Este repositório não possui descrição"}</p>
              <a href={featured.html_url} target="_blank" rel="noopener noreferrer" className="secondary-button">Ver no GitHub <span aria-hidden="true">↗</span><span className="sr-only"> (abre em nova aba)</span></a>
            </>
          ) : <p className="empty-copy">Nenhum repositório público disponível para destacar</p>}
        </section>
      ) : tela === "ritmo" ? (
        <section aria-label="Ritmo da atividade" className="chapter-panel rhythm-panel">
          <div className="panel-heading"><span>Atividade pública recente</span><span className="subtle-pill">Últimos {rhythm.windowDays} dias</span></div>
          {rhythm.mostActiveDay && rhythm.mostActivePeriod ? (
            <dl className="rhythm-grid">
              <div><dt>Dia mais ativo</dt><dd className="rhythm-value">{rhythm.mostActiveDay.name}</dd><dd className="metric-note">{rhythm.mostActiveDay.events} eventos</dd></div>
              <div><dt>Período mais ativo</dt><dd className="rhythm-value">{rhythm.mostActivePeriod.name}</dd><dd className="metric-note">{rhythm.mostActivePeriod.range} · {rhythm.mostActivePeriod.events} eventos</dd></div>
            </dl>
          ) : <p className="empty-copy">Nenhum evento público disponível para identificar seu ritmo</p>}
          <div className="rhythm-footer"><span>{rhythm.eventsAnalyzed} eventos analisados</span><span>Horário de Brasília</span></div>
          <p className="panel-caption">Até 300 eventos públicos dos últimos {rhythm.windowDays} dias no momento da geração</p>
        </section>
      ) : (
        <>
          <WrappedSummary wrapped={wrapped} />
          <WrappedReactions wrappedId={wrapped.id} usuario={wrapped.username} />
        </>
      )}
      {tela === "resumo" && (
        <nav aria-label="Ações ao finalizar a retrospectiva" className="story-ending-actions">
          <Link href={`${base}/compartilhar`} className="primary-button">Compartilhar <span aria-hidden="true">→</span></Link>
          <Link href={base} className="back-link">← Voltar à capa</Link>
        </nav>
      )}
    </main>
  );
}
