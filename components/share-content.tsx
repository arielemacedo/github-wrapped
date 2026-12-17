import Link from "next/link";
import { notFound } from "next/navigation";
import { WRAPPED_YEAR } from "@/lib/config";
import { getWrapped } from "@/lib/wrapped";
import { ShareLinkForm } from "./share-link-form";
import { ShareImageActions } from "./share-image-actions";

export async function ShareContent({ usuario }: { usuario: string }) {
  const wrapped = await getWrapped(usuario, WRAPPED_YEAR);
  if (!wrapped) notFound();
  const path = `/${encodeURIComponent(wrapped.username)}`;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://github-wrapped-rust.vercel.app";
  const shareUrl = siteUrl ? new URL(path, siteUrl).href : path;

  return (
    <div className="share-content">
      <p className="eyebrow">GitHub Wrapped · {wrapped.year}</p>
      <h1 id="share-title">Compartilhar retrospectiva</h1>
      <ShareImageActions
        shareUrl={shareUrl}
        username={wrapped.username}
        year={wrapped.year}
        name={wrapped.data.profile.name || wrapped.data.profile.login}
        avatarUrl={wrapped.data.profile.avatar_url}
        repositoriesCount={wrapped.data.repositories.publicRepositories}
        followersCount={wrapped.data.profile.followers}
        starsCount={wrapped.data.repositories.totalStars}
        topLanguage={wrapped.data.repositories.topLanguages[0]?.name ?? null}
        highlightName={wrapped.data.repositories.featuredRepository?.name ?? null}
      />
      <ShareLinkForm path={shareUrl} />
      <Link href={path} className="back-link">
        ← Voltar à capa
      </Link>
    </div>
  );
}

export async function ShareContentFromParams({ params }: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;
  return <ShareContent usuario={usuario} />;
}
