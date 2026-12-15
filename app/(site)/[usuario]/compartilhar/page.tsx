import Link from "next/link";

export default async function SharePage({ params }: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;

  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">Compartilhar retrospectiva de {usuario}</h1>
      <p className="mt-4">O compartilhamento será habilitado quando a retrospectiva for gerada e salva.</p>
      <Link href={`/${encodeURIComponent(usuario)}`} className="mt-6 inline-block underline">
        ← Voltar à capa
      </Link>
    </main>
  );
}
