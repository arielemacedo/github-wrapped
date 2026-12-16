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
  const base = `/${encodeURIComponent(usuario)}`;
  const currentIndex = chapters.indexOf(tela);
  if (currentIndex === -1) notFound();

  const wrapped = await getWrapped(usuario, WRAPPED_YEAR);
  if (!wrapped) notFound();
  const featuredRepository = wrapped?.data.repositories.featuredRepository;
  const rhythm = wrapped?.data.rhythm;

  const previous = currentIndex > 0 ? chapters[currentIndex - 1] : undefined;
  const next = chapters[currentIndex + 1];

  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">Retrospectiva de {usuario}</h1>
      <p className="mt-4">Capítulo: {tela}</p>
      {tela === "numeros" && wrapped ? (
        <section className="mt-6" aria-labelledby="numbers-title">
          <h2 id="numbers-title" className="text-2xl font-bold">Números · {wrapped.year}</h2>
          <dl className="mt-4 flex flex-wrap gap-8">
            <div>
              <dt>Repositórios públicos</dt>
              <dd className="text-3xl font-bold">{wrapped.data.repositories.publicRepositories.toLocaleString("pt-BR")}</dd>
            </div>
            <div>
              <dt>Seguidores</dt>
              <dd className="text-3xl font-bold">{wrapped.data.profile.followers.toLocaleString("pt-BR")}</dd>
            </div>
            <div>
              <dt>Estrelas recebidas</dt>
              <dd className="text-3xl font-bold">{wrapped.data.repositories.totalStars.toLocaleString("pt-BR")}</dd>
            </div>
          </dl>
          <p className="mt-4 text-sm">Dados públicos no momento da geração, sem filtrar apenas a atividade de {wrapped.year}</p>
        </section>
      ) : tela === "linguagens" && wrapped ? (
        <section className="mt-6" aria-labelledby="languages-title">
          <h2 id="languages-title" className="text-2xl font-bold">Linguagens · {wrapped.year}</h2>
          <p className="mt-4">Até cinco linguagens, pela quantidade de repositórios em que são a linguagem principal</p>
          {wrapped.data.repositories.topLanguages.length > 0 ? (
            <ol className="mt-4 list-inside list-decimal space-y-2">
              {wrapped.data.repositories.topLanguages.map((language) => (
                <li key={language.name}>
                  <strong>{language.name}</strong> — {language.repositories.toLocaleString("pt-BR")} {language.repositories === 1 ? "repositório" : "repositórios"}
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-4">Nenhuma linguagem identificada nos repositórios públicos desta retrospectiva</p>
          )}
          <p className="mt-4 text-sm">Dados salvos no momento da geração, sem medir linhas de código ou tempo de uso</p>
        </section>
      ) : tela === "destaque" && wrapped ? (
        <section className="mt-6" aria-labelledby="featured-title">
          <h2 id="featured-title" className="text-2xl font-bold">Repositório destaque · {wrapped.year}</h2>
          {featuredRepository ? (
            <div className="mt-4 space-y-3">
              <h3 className="text-xl font-bold">{featuredRepository.name}</h3>
              <p>{featuredRepository.description || "Este repositório não possui descrição"}</p>
              <p>{featuredRepository.stargazers_count.toLocaleString("pt-BR")} {featuredRepository.stargazers_count === 1 ? "estrela recebida" : "estrelas recebidas"}</p>
              <a href={featuredRepository.html_url} target="_blank" rel="noopener noreferrer" className="inline-block underline">
                Ver repositório no GitHub (abre em nova aba)
              </a>
            </div>
          ) : (
            <p className="mt-4">Nenhum repositório público disponível para destacar nesta retrospectiva</p>
          )}
          <p className="mt-4 text-sm">Repositório com mais estrelas no momento da geração; em caso de empate, o nome completo em ordem alfabética define o destaque</p>
        </section>
      ) : tela === "ritmo" && wrapped && rhythm ? (
        <section className="mt-6" aria-labelledby="rhythm-title">
          <h2 id="rhythm-title" className="text-2xl font-bold">Ritmo · {wrapped.year}</h2>
          {rhythm.mostActiveDay && rhythm.mostActivePeriod ? (
            <dl className="mt-4 flex flex-wrap gap-8">
              <div>
                <dt>Dia com mais atividade</dt>
                <dd className="text-xl font-bold">{rhythm.mostActiveDay.name}</dd>
                <dd>{rhythm.mostActiveDay.events.toLocaleString("pt-BR")} {rhythm.mostActiveDay.events === 1 ? "evento" : "eventos"}</dd>
              </div>
              <div>
                <dt>Período com mais atividade</dt>
                <dd className="text-xl font-bold">{rhythm.mostActivePeriod.name}</dd>
                <dd>{rhythm.mostActivePeriod.range}</dd>
                <dd>{rhythm.mostActivePeriod.events.toLocaleString("pt-BR")} {rhythm.mostActivePeriod.events === 1 ? "evento" : "eventos"}</dd>
              </div>
            </dl>
          ) : (
            <p className="mt-4">Nenhum evento público disponível para identificar o ritmo nesta retrospectiva</p>
          )}
          <p className="mt-4">Eventos analisados: {rhythm.eventsAnalyzed.toLocaleString("pt-BR")}</p>
          <p className="mt-2">Fuso de Brasília ({rhythm.timeZone})</p>
          <p className="mt-4 text-sm">Últimos {rhythm.windowDays} dias no momento da geração, com até 300 eventos públicos; não representa o ano inteiro nem mede horas trabalhadas</p>
          <p className="mt-2 text-sm">O dia e o período são contados separadamente e podem corresponder a eventos diferentes</p>
        </section>
      ) : (
        <>
          <WrappedSummary wrapped={wrapped} />
          <WrappedReactions wrappedId={wrapped.id} usuario={wrapped.username} />
        </>
      )}
      <nav aria-label="Avançar ou voltar nos capítulos" className="mt-6 flex flex-wrap gap-6">
        {previous && (
          <Link href={`${base}/${previous}`} className="underline">← Anterior</Link>
        )}
        {next ? (
          <Link href={`${base}/${next}`} className="underline">Próximo →</Link>
        ) : (
          <Link href={`${base}/compartilhar`} className="underline">Compartilhar</Link>
        )}
      </nav>
      <Link href={base} className="mt-6 inline-block underline">
        ← Voltar à capa
      </Link>
    </main>
  );
}
