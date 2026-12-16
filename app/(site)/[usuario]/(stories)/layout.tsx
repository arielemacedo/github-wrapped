import Link from "next/link";
import { Suspense } from "react";
import { AutoAdvance } from "@/components/player/auto-advance";
import { ViewTracker } from "@/components/player/view-tracker";

async function ChapterLinks({ params }: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;
  const base = `/${encodeURIComponent(usuario)}`;

  return (
    <>
      <nav aria-label="Capítulos da retrospectiva" className="flex flex-wrap gap-6">
        <Link href={`${base}/numeros`} className="underline">Números</Link>
        <Link href={`${base}/linguagens`} className="underline">Linguagens</Link>
        <Link href={`${base}/destaque`} className="underline">Destaque</Link>
        <Link href={`${base}/ritmo`} className="underline">Ritmo</Link>
        <Link href={`${base}/resumo`} className="underline">Resumo</Link>
      </nav>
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
    <section>
      <header className="border-b p-8">
        <p className="mb-4 font-bold">Capítulos da retrospectiva</p>
        <Suspense fallback={<p role="status">Carregando navegação…</p>}>
          <ChapterLinks params={params} />
        </Suspense>
      </header>
      {children}
    </section>
  );
}
