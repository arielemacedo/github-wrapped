import Link from "next/link";
import { notFound } from "next/navigation";
import { getWrapped } from "@/lib/wrapped";
import { WRAPPED_YEAR } from "@/lib/config";
import { UpdateWrappedForm } from "@/components/update-wrapped-form";
import { GitHubIcon } from "@/components/github-icon";

export default async function UserPage({ params }: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;
  const wrapped = await getWrapped(usuario, WRAPPED_YEAR);
  if (!wrapped) notFound();
  const { profile } = wrapped.data;
  const base = `/${encodeURIComponent(wrapped.username)}`;

  return (
    <main className="cover-page route-page">
      <Link href="/" className="back-link">← Voltar ao início</Link>
      <div className="cover-card">
      <p className="eyebrow">Retrospectiva {wrapped.year}</p>
      <div className="cover-profile">
        <picture>
        <img src={profile.avatar_url} alt={`Avatar de ${profile.login}`} width={96} height={96} className="cover-avatar" />
        </picture>
        <div>
          <h1>{profile.name || profile.login}</h1>
          <a className="cover-login" href={`https://github.com/${encodeURIComponent(profile.login)}`}
            target="_blank" rel="noopener noreferrer"
            aria-label={`Ver perfil de ${profile.login} no GitHub (abre em nova aba)`}>
            <GitHubIcon />
            <span>@{profile.login}</span>
          </a>
        </div>
      </div>
      {profile.bio && <p className="cover-bio">{profile.bio}</p>}
      <p className="cover-description">Seu GitHub em cinco capítulos</p>
      <div className="story-actions">
        <Link href={`${base}/numeros`} className="primary-button">
          Começar retrospectiva ↗
        </Link>
        <Link href={`${base}/compartilhar`} className="text-link">
          Compartilhar ↗
        </Link>
      </div>
      </div>
      <UpdateWrappedForm usuario={wrapped.username} />
    </main>
  );
}
