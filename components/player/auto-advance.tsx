"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { chapters } from "@/lib/chapters";

const DURATION = 7_000;

export function AutoAdvance({ usuario }: { usuario: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [paused, setPaused] = useState(false);
  const clock = useRef({ path: "", elapsed: 0 });
  const base = `/${encodeURIComponent(usuario)}`;
  const index = chapters.findIndex((chapter) => pathname === `${base}/${chapter}`);
  const next = index >= 0 ? chapters[index + 1] : undefined;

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
  if (!next) return <p className="mt-4">Último capítulo — você chegou ao resumo</p>;

  return (
    <div className="mt-4 flex flex-wrap items-center gap-4">
      <p>{paused ? "Avanço automático pausado" : "Avanço automático a cada 7 segundos"}</p>
      <button type="button" className="cursor-pointer underline" aria-pressed={paused}
        onClick={() => setPaused((value) => !value)}>
        {paused ? "Continuar" : "Pausar"}
      </button>
    </div>
  );
}
