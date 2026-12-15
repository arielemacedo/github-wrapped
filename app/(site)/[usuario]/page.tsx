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
      <div className="mt-6 flex flex-wrap gap-6">
        <Link href={`/${encodeURIComponent(usuario)}/numeros`} className="underline">
          Ver capítulo: números
        </Link>
        <Link href={`/${encodeURIComponent(usuario)}/linguagens`} className="underline">
          Ver capítulo: linguagens
        </Link>
        <Link href={`/${encodeURIComponent(usuario)}/compartilhar`} className="underline">
          Compartilhar
        </Link>
      </div>
      <Link href="/" className="mt-6 inline-block underline">
        ← Voltar ao início
      </Link>
    </main>
  );
}
