import { ShareContent } from "@/components/share-content";
import { ShareModal } from "@/components/player/share-modal";

export default async function ShareModalPage({ params }: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;
  return (
    <ShareModal>
      <ShareContent usuario={usuario} />
    </ShareModal>
  );
}
