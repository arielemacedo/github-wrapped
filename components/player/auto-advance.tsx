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

  if (progress.path !== pathname) {
    setProgress({ path: pathname, percent: 0 });
  }

  useEffect(() => {
    if (clock.current.path !== pathname) clock.current = { path: pathname, elapsed: 0 };
    if (!next || paused) return;
    let lastTick = performance.now();

    const timer = window.setInterval(() => {
      const now = performance.now();
      const delta = now - lastTick;
      lastTick = now;
      if (document.hidden || document.querySelector("dialog[open], [data-story-loading], [data-story-error]")) return;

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

  useEffect(() => {
    if (index < 0) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.repeat || event.defaultPrevented) return;
      if (document.querySelector("dialog[open], [data-story-loading], [data-story-error]")) return;

      const target = event.target;
      if (target instanceof HTMLElement && (
        target.isContentEditable || target.closest("input, textarea, select, [role='slider']")
      )) return;

      event.preventDefault();
      const destination = event.key === "ArrowLeft" ? chapters[index - 1] : next;
      if (destination) router.push(`${base}/${destination}`, { scroll: false });
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [base, index, next, router]);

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
      <p className="mt-2 text-sm">Use ← e → para voltar ou avançar entre os capítulos</p>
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
