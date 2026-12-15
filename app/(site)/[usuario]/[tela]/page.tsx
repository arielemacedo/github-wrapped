import Link from "next/link";

export default async function StoryPage({ params }: {
  params: Promise<{ usuario: string; tela: string }>;
}) {
  const { usuario, tela } = await params;

  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">Retrospectiva de {usuario}</h1>
      <p className="mt-4">Capítulo: {tela}</p>
      <p className="mt-2">Esta página recebe o usuário e a tela pelo endereço.</p>
      <Link href={`/${encodeURIComponent(usuario)}`} className="mt-6 inline-block underline">
        ← Voltar à capa
      </Link>
    </main>
  );
}
