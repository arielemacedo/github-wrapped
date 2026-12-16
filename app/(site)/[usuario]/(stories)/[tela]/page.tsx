import Link from "next/link";
import { notFound } from "next/navigation";
import { chapters } from "@/lib/chapters";
import { WRAPPED_YEAR } from "@/lib/config";
import { getWrapped } from "@/lib/wrapped";

export default async function StoryPage({ params }: {
  params: Promise<{ usuario: string; tela: string }>;
}) {
  const { usuario, tela } = await params;
  const base = `/${encodeURIComponent(usuario)}`;
  const currentIndex = chapters.indexOf(tela);
  if (currentIndex === -1) notFound();

  const usesSavedData = tela === "numeros" || tela === "linguagens";
  const wrapped = usesSavedData ? await getWrapped(usuario, WRAPPED_YEAR) : null;
  if (usesSavedData && !wrapped) notFound();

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
      ) : (
        <p className="mt-2">Esta página recebe o usuário e a tela pelo endereço.</p>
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
