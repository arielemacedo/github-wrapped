"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { chapters } from "@/lib/chapters";

const DURATION = 7_000;

export function AutoAdvance({ usuario }: { usuario: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState({ path: "", percent: 0 });
  const clock = useRef({ path: "", elapsed: 0 });
  const base = `/${encodeURIComponent(usuario)}`;
  const index = chapters.findIndex((chapter) => pathname === `${base}/${chapter}`);
  const next = index >= 0 ? chapters[index + 1] : undefined;
  const currentPercent = progress.path === pathname ? progress.percent : 0;

  useEffect(() => {
    if (!next || paused) return;
    if (clock.current.path !== pathname) clock.current = { path: pathname, elapsed: 0 };
    let lastTick = performance.now();

    const timer = window.setInterval(() => {
      const now = performance.now();
      const delta = now - lastTick;
      lastTick = now;
      if (document.hidden || document.querySelector("dialog[open], [data-story-loading]")) return;

      clock.current.elapsed += delta;
      setProgress({ path: pathname, percent: Math.min(100, clock.current.elapsed / DURATION * 100) });
      if (clock.current.elapsed >= DURATION) {
        window.clearInterval(timer);
        router.push(`${base}/${next}`, { scroll: false });
      }
    }, 100);

    // Evita contar o tempo em que a aba ficou oculta.
    const resetTick = () => { lastTick = performance.now(); };
    document.addEventListener("visibilitychange", resetTick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", resetTick);
    };
  }, [base, next, pathname, paused, router]);

  if (index < 0) return null;
  return (
    <div className="mt-4">
      <div className="flex gap-2" aria-label="Progresso da retrospectiva">
        {chapters.map((chapter, chapterIndex) => (
          <progress key={chapter} max={100}
            value={chapterIndex < index || !next ? 100 : chapterIndex === index ? currentPercent : 0}
            aria-label={`Progresso do capítulo ${chapter}`}
            className="h-2 min-w-0 flex-1 accent-purple-500" />
        ))}
      </div>
      {!next ? (
        <p className="mt-4">Último capítulo — você chegou ao resumo</p>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <p>{paused ? "Avanço automático pausado" : "Avanço automático a cada 7 segundos"}</p>
          <button type="button" className="cursor-pointer underline" aria-pressed={paused}
            onClick={() => setPaused((value) => !value)}>
            {paused ? "Continuar" : "Pausar"}
          </button>
        </div>
      )}
    </div>
  );
}
