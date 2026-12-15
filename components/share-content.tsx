import Link from "next/link";

export function ShareContent({ usuario }: { usuario: string }) {
  return (
    <>
      <h1 id="share-title" className="text-3xl font-bold">Compartilhar retrospectiva de {usuario}</h1>
      <p className="mt-4">O compartilhamento será habilitado quando a retrospectiva for gerada e salva.</p>
      <Link href={`/${encodeURIComponent(usuario)}`} className="mt-6 inline-block underline">
        ← Voltar à capa
      </Link>
    </>
  );
}
