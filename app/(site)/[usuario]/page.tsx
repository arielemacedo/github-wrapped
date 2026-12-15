import Link from "next/link";

export default async function UserPage({ params }: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;

  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">Retrospectiva de {usuario}</h1>
      <p className="mt-4">O nome acima foi recebido pelo endereço da página.</p>
      <p className="mt-2">Ainda não estamos buscando dados do GitHub.</p>
      <Link href="/" className="mt-6 inline-block underline">
        ← Voltar ao início
      </Link>
    </main>
  );
}
