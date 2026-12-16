import { ShareContent } from "@/components/share-content";

export default async function SharePage({ params }: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;

  return (
    <main className="route-page share-page">
      <ShareContent usuario={usuario} />
    </main>
  );
}
