import type { WrappedRecord } from "@/lib/wrapped";

export function WrappedSummary({ wrapped, titleId = "summary-title" }: {
  wrapped: WrappedRecord;
  titleId?: string;
}) {
  const { profile, repositories, rhythm } = wrapped.data;
  const activeDay = rhythm.mostActiveDay?.name;
  const activePeriod = rhythm.mostActivePeriod?.name;
  return (
    <section className="summary-card" aria-labelledby={titleId}>
      <header className="summary-header">
        <picture><img src={profile.avatar_url} width={44} height={44} alt={`Avatar de ${profile.login}`} /></picture>
        <div><h2 id={titleId}>{profile.name || profile.login}</h2><p>@{profile.login}</p></div>
        <span className="summary-year">{wrapped.year}</span>
      </header>
      <dl className="summary-stats">
        <div><dt>Repositórios</dt><dd>{repositories.publicRepositories.toLocaleString("pt-BR")}</dd></div>
        <div><dt>Seguidores</dt><dd>{profile.followers.toLocaleString("pt-BR")}</dd></div>
        <div><dt>Estrelas</dt><dd>{repositories.totalStars.toLocaleString("pt-BR")}</dd></div>
      </dl>
      <dl className="summary-highlights">
        <div><dt>Linguagem principal</dt><dd>{repositories.topLanguages[0]?.name ?? "Não identificada"}</dd></div>
        <div><dt>Repositório destaque</dt><dd>{repositories.featuredRepository?.name ?? "Nenhum disponível"}</dd></div>
        <div><dt>Dia mais ativo</dt><dd>{activeDay ? activeDay.charAt(0).toLocaleUpperCase("pt-BR") + activeDay.slice(1) : "Sem eventos"}</dd></div>
        <div><dt>Período mais ativo</dt><dd>{activePeriod && rhythm.mostActivePeriod ? `${activePeriod.charAt(0).toLocaleUpperCase("pt-BR") + activePeriod.slice(1)} · ${rhythm.mostActivePeriod.range}` : "Sem eventos"}</dd></div>
      </dl>
      <p className="summary-footnote">Ritmo · últimos {rhythm.windowDays} dias · até 300 eventos · Brasília</p>
    </section>
  );
}
