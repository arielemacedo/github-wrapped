import Link from "next/link";
import { notFound } from "next/navigation";
import { getWrapped } from "@/lib/wrapped";
import { WRAPPED_YEAR } from "@/lib/config";
import { UpdateWrappedForm } from "@/components/update-wrapped-form";

export default async function UserPage({ params }: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;
  const wrapped = await getWrapped(usuario, WRAPPED_YEAR);
  if (!wrapped) notFound();
  const { profile } = wrapped.data;
  const base = `/${encodeURIComponent(wrapped.username)}`;

  return (
    <main className="p-8">
      <picture>
        <img src={profile.avatar_url} alt={`Avatar de ${profile.login}`} width={96} height={96} className="mb-4 rounded-full" />
      </picture>
      <h1 className="text-3xl font-bold">Retrospectiva de {profile.name || profile.login}</h1>
      <p className="mt-4">@{profile.login} · {wrapped.year}</p>
      {profile.bio && <p className="mt-2">{profile.bio}</p>}
      <div className="mt-6 flex flex-wrap gap-6">
        <Link href={`${base}/numeros`} className="underline">
          Começar
        </Link>
        <Link href={`${base}/linguagens`} className="underline">
          Ver capítulo: linguagens
        </Link>
        <Link href={`${base}/compartilhar`} className="underline">
          Compartilhar
        </Link>
      </div>
      <UpdateWrappedForm usuario={wrapped.username} />
      <Link href="/" className="mt-6 inline-block underline">
        ← Voltar ao início
      </Link>
    </main>
  );
}
