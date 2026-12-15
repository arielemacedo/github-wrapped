import Link from "next/link";
import { notFound } from "next/navigation";
import { getGitHubProfile } from "@/lib/github";

export default async function UserPage({ params }: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;
  const profile = await getGitHubProfile(usuario);
  if (!profile) notFound();

  return (
    <main className="p-8">
      <picture>
        <img src={profile.avatar_url} alt={`Avatar de ${profile.login}`} width={96} height={96} className="mb-4 rounded-full" />
      </picture>
      <h1 className="text-3xl font-bold">Retrospectiva de {profile.name || profile.login}</h1>
      <p className="mt-4">@{profile.login} · 2026</p>
      {profile.bio && <p className="mt-2">{profile.bio}</p>}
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
