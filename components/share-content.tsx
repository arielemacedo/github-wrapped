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
    <>
      <h1 id="share-title" className="text-3xl font-bold">Compartilhar retrospectiva de {usuario}</h1>
      <WrappedSummary wrapped={wrapped} titleId="share-summary-title" />
      <ShareLinkForm path={path} />
      <Link href={path} className="mt-6 inline-block underline">
        ← Voltar à capa
      </Link>
    </>
  );
}
