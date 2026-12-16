import type { WrappedRecord } from "@/lib/wrapped";

export function WrappedSummary({ wrapped, titleId = "summary-title" }: {
  wrapped: WrappedRecord;
  titleId?: string;
}) {
  const { profile, repositories, rhythm } = wrapped.data;
  const topLanguage = repositories.topLanguages[0];

  return (
    <section className="mt-6 max-w-xl rounded-xl border p-6" aria-labelledby={titleId}>
      <h2 id={titleId} className="text-2xl font-bold">Resumo · {wrapped.year}</h2>
      <p className="mt-2 font-medium">{profile.name || profile.login} · @{profile.login}</p>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <dt>Repositórios públicos</dt>
          <dd className="font-bold">{repositories.publicRepositories.toLocaleString("pt-BR")}</dd>
        </div>
        <div>
          <dt>Seguidores</dt>
          <dd className="font-bold">{profile.followers.toLocaleString("pt-BR")}</dd>
        </div>
        <div>
          <dt>Estrelas recebidas</dt>
          <dd className="font-bold">{repositories.totalStars.toLocaleString("pt-BR")}</dd>
        </div>
        <div>
          <dt>Linguagem principal por quantidade de repositórios</dt>
          <dd className="font-bold">{topLanguage?.name ?? "Nenhuma linguagem identificada"}</dd>
        </div>
        <div>
          <dt>Repositório destaque</dt>
          <dd className="font-bold">{repositories.featuredRepository?.name ?? "Nenhum repositório disponível"}</dd>
        </div>
        <div>
          <dt>Dia com mais atividade</dt>
          <dd className="font-bold">{rhythm.mostActiveDay?.name ?? "Sem eventos disponíveis"}</dd>
        </div>
        <div>
          <dt>Período com mais atividade</dt>
          <dd className="font-bold">
            {rhythm.mostActivePeriod
              ? `${rhythm.mostActivePeriod.name} (${rhythm.mostActivePeriod.range})`
              : "Sem eventos disponíveis"}
          </dd>
        </div>
      </dl>
      <p className="mt-4 text-sm">Dados públicos salvos no momento da geração, sem filtrar apenas a atividade de {wrapped.year}</p>
      <p className="mt-2 text-sm">Ritmo: últimos {rhythm.windowDays} dias, até 300 eventos públicos, no fuso de Brasília ({rhythm.timeZone})</p>
      <p className="mt-2 text-sm">Dia e período são destaques independentes; não representam horas trabalhadas</p>
    </section>
  );
}
