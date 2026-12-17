import { Suspense } from "react";
import { ShareContentFromParams } from "@/components/share-content";
import { ShareModal } from "@/components/player/share-modal";

export default function ShareModalPage({ params }: {
  params: Promise<{ usuario: string }>;
}) {
  return (
    <ShareModal>
      <Suspense fallback={<p role="status">Carregando compartilhamento…</p>}>
        <ShareContentFromParams params={params} />
      </Suspense>
    </ShareModal>
  );
}
