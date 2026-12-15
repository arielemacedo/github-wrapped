import Link from "next/link";

const chapters = ["numeros", "linguagens", "destaque", "ritmo", "resumo"];

export default async function StoryPage({ params }: {
  params: Promise<{ usuario: string; tela: string }>;
}) {
  const { usuario, tela } = await params;
  const base = `/${encodeURIComponent(usuario)}`;
  const currentIndex = chapters.indexOf(tela);
  const previous = currentIndex > 0 ? chapters[currentIndex - 1] : undefined;
  const next = currentIndex >= 0 ? chapters[currentIndex + 1] : undefined;

  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">Retrospectiva de {usuario}</h1>
      <p className="mt-4">Capítulo: {tela}</p>
      <p className="mt-2">Esta página recebe o usuário e a tela pelo endereço.</p>
      {currentIndex >= 0 && (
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
      )}
      <Link href={base} className="mt-6 inline-block underline">
        ← Voltar à capa
      </Link>
    </main>
  );
}
