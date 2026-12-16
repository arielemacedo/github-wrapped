import { Suspense } from "react";
import { AutoAdvance } from "@/components/player/auto-advance";
import { ViewTracker } from "@/components/player/view-tracker";

async function PlayerContent({ params }: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;

  return (
    <>
      <AutoAdvance usuario={usuario} />
      <ViewTracker usuario={usuario} />
    </>
  );
}

export default function StoriesLayout({ children, params }: {
  children: React.ReactNode;
  params: Promise<{ usuario: string }>;
}) {
  return (
    <section className="stories-shell">
      <header className="player-header">
        <Suspense fallback={<p role="status">Carregando navegação…</p>}>
          <PlayerContent params={params} />
        </Suspense>
      </header>
      {children}
    </section>
  );
}
