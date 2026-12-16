import Link from "next/link";
import { notFound } from "next/navigation";
import { WRAPPED_YEAR } from "@/lib/config";
import { getWrapped } from "@/lib/wrapped";
import { WrappedSummary } from "./wrapped-summary";
import { ShareLinkForm } from "./share-link-form";

export async function ShareContent({ usuario }: { usuario: string }) {
  const wrapped = await getWrapped(usuario, WRAPPED_YEAR);
  if (!wrapped) notFound();
  const path = `/${encodeURIComponent(wrapped.username)}`;

  return (
    <div className="share-content">
      <p className="eyebrow">GitHub Wrapped · {wrapped.year}</p>
      <h1 id="share-title">Compartilhar retrospectiva</h1>
      <WrappedSummary wrapped={wrapped} titleId="share-summary-title" />
      <ShareLinkForm path={path} />
      <Link href={path} className="back-link">
        ← Voltar à capa
      </Link>
    </div>
  );
}
