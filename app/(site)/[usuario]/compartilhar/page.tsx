import { Suspense } from "react";
import { ShareContentFromParams } from "@/components/share-content";

export default function SharePage({ params }: {
  params: Promise<{ usuario: string }>;
}) {
  return (
    <main className="route-page share-page">
      <Suspense fallback={<p role="status">Carregando compartilhamento…</p>}>
        <ShareContentFromParams params={params} />
      </Suspense>
    </main>
  );
}
