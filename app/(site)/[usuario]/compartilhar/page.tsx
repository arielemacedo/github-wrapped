import { ShareContent } from "@/components/share-content";

export default async function SharePage({ params }: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;

  return (
    <main className="p-8">
      <ShareContent usuario={usuario} />
    </main>
  );
}
