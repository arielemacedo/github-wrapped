"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { chapters } from "@/lib/chapters";
import Link from "next/link";

const DURATION = 7_000;

export function AutoAdvance({ usuario }: { usuario: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState({ path: "", percent: 0 });
  const playerRef = useRef<HTMLDivElement>(null);
  const touchHeld = useRef(false);
  const clock = useRef({ path: "", elapsed: 0 });
  const base = `/${encodeURIComponent(usuario)}`;
  const index = chapters.findIndex((chapter) => pathname === `${base}/${chapter}`);
  const next = index >= 0 ? chapters[index + 1] : undefined;
  const currentPercent = progress.path === pathname ? progress.percent : 0;

  if (progress.path !== pathname) {
    setProgress({ path: pathname, percent: 0 });
  }

  useLayoutEffect(() => {
    if (index < 0) return;
    const shell = playerRef.current?.closest(".stories-shell");
    if (shell) shell.scrollTop = 0;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [index, pathname]);

  useEffect(() => {
    if (index < 0) return;
    const previous = chapters[index - 1];
    if (next) router.prefetch(`${base}/${next}`, { kind: "full" });
    if (previous) router.prefetch(`${base}/${previous}`, { kind: "full" });
  }, [base, index, next, router]);

  useEffect(() => {
    if (clock.current.path !== pathname) clock.current = { path: pathname, elapsed: 0 };
    if (!next || paused) return;
    let lastTick = performance.now();

    const timer = window.setInterval(() => {
      const now = performance.now();
      const delta = now - lastTick;
      lastTick = now;
      if (touchHeld.current || document.hidden || document.querySelector("dialog[open], [data-story-loading], [data-story-error]")) return;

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
      const space = event.code === "Space";
      if (!space && event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.repeat || event.defaultPrevented) return;
      if (document.querySelector("dialog[open], [data-story-loading], [data-story-error]")) return;

      const target = event.target;
      if (target instanceof HTMLElement && (
        target.isContentEditable || target.closest("input, textarea, select, [role='slider']")
      )) return;

      if (space && target instanceof Element && target.closest("button, a, [role='button']")) return;
      event.preventDefault();
      if (space) {
        if (next) setPaused((value) => !value);
        return;
      }
      const destination = event.key === "ArrowLeft" ? chapters[index - 1] : next;
      if (destination) router.push(`${base}/${destination}`, { scroll: false });
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [base, index, next, router]);

  useEffect(() => {
    const player = playerRef.current?.closest(".stories-shell");
    if (index < 0 || !player) return;
    let gesture: { identifier: number; x: number; y: number; startedAt: number; moved: boolean } | null = null;
    const blocked = () => Boolean(document.querySelector(
      "dialog[open], [data-story-loading], [data-story-error]",
    ));
    const cancelGesture = () => {
      gesture = null;
      touchHeld.current = false;
    };

    function onTouchStart(event: TouchEvent) {
      cancelGesture();
      if (event.touches.length !== 1 || blocked()) return;
      const target = event.target;
      if (target instanceof Element && target.closest(
        "input, textarea, select, button, a, [contenteditable]:not([contenteditable='false']), [role='slider']",
      )) return;
      const touch = event.touches[0];
      touchHeld.current = true;
      gesture = { identifier: touch.identifier, x: touch.clientX, y: touch.clientY, startedAt: performance.now(), moved: false };
    }

    function onTouchMove(event: TouchEvent) {
      if (!gesture) return;
      if (event.touches.length !== 1) return cancelGesture();
      const touch = event.touches[0];
      if (Math.hypot(touch.clientX - gesture.x, touch.clientY - gesture.y) > 10) {
        gesture.moved = true;
        touchHeld.current = false;
      }
    }

    function onAdditionalTouch(event: TouchEvent) {
      if (event.touches.length !== 1) cancelGesture();
    }

    function onTouchEnd(event: TouchEvent) {
      const start = gesture;
      cancelGesture();
      if (!start || event.touches.length !== 0 || event.changedTouches.length !== 1 || blocked()) return;
      const touch = event.changedTouches[0];
      if (touch.identifier !== start.identifier) return;
      const deltaX = touch.clientX - start.x;
      const deltaY = touch.clientY - start.y;
      const tap = !start.moved && Math.hypot(deltaX, deltaY) <= 10
        && performance.now() - start.startedAt <= 350;
      const held = performance.now() - start.startedAt > 350;
      if (held && !start.moved) return;
      const swipe = Math.abs(deltaX) >= 50 && Math.abs(deltaX) > Math.abs(deltaY);
      if (!tap && !swipe) return;
      const bounds = player!.getBoundingClientRect();
      const forward = tap ? touch.clientX >= bounds.left + bounds.width / 2 : deltaX < 0;
      const destination = forward ? next : chapters[index - 1];
      if (destination) router.push(`${base}/${destination}`, { scroll: false });
    }

    let mouseStart: { x: number; y: number } | null = null;
    function onPointerDown(event: PointerEvent) {
      mouseStart = null;
      if (event.pointerType !== "mouse" || event.button !== 0 || blocked()) return;
      if (event.target instanceof Element && event.target.closest(
        "input, textarea, select, button, a, [contenteditable]:not([contenteditable='false']), [role='slider']",
      )) return;
      mouseStart = { x: event.clientX, y: event.clientY };
    }
    function onPointerUp(event: PointerEvent) {
      const start = mouseStart;
      mouseStart = null;
      if (!start || event.pointerType !== "mouse" || event.button !== 0 || blocked()) return;
      if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 10) return;
      if (window.getSelection()?.toString()) return;
      const bounds = player!.getBoundingClientRect();
      const destination = event.clientX >= bounds.left + bounds.width / 2 ? next : chapters[index - 1];
      if (destination) router.push(`${base}/${destination}`, { scroll: false });
    }
    const cancelMouse = () => { mouseStart = null; };
    player.addEventListener("pointerdown", onPointerDown as EventListener);
    player.addEventListener("pointerup", onPointerUp as EventListener);
    window.addEventListener("pointercancel", cancelMouse);
    window.addEventListener("blur", cancelMouse);

    // O gesto começa somente no player; outro dedo, mesmo fora dele, cancela.
    player.addEventListener("touchstart", onTouchStart as EventListener, { passive: true });
    player.addEventListener("touchmove", onTouchMove as EventListener, { passive: true });
    player.addEventListener("touchend", onTouchEnd as EventListener, { passive: true });
    window.addEventListener("touchstart", onAdditionalTouch, { passive: true });
    window.addEventListener("touchcancel", cancelGesture, { passive: true });
    window.addEventListener("blur", cancelGesture);
    document.addEventListener("visibilitychange", cancelGesture);
    return () => {
      cancelGesture();
      player.removeEventListener("pointerdown", onPointerDown as EventListener);
      player.removeEventListener("pointerup", onPointerUp as EventListener);
      window.removeEventListener("pointercancel", cancelMouse);
      window.removeEventListener("blur", cancelMouse);
      window.removeEventListener("blur", cancelGesture);
      document.removeEventListener("visibilitychange", cancelGesture);
      player.removeEventListener("touchstart", onTouchStart as EventListener);
      player.removeEventListener("touchmove", onTouchMove as EventListener);
      player.removeEventListener("touchend", onTouchEnd as EventListener);
      window.removeEventListener("touchstart", onAdditionalTouch);
      window.removeEventListener("touchcancel", cancelGesture);
    };
  }, [base, index, next, router]);

  if (index < 0) return null;
  return (
    <div ref={playerRef} className="story-player">
      <p className="sr-only" role="status">{paused ? "Avanço automático pausado" : "Retrospectiva em reprodução"}</p>
      <nav className="player-progress" aria-label="Capítulos da retrospectiva">
        {chapters.map((chapter, chapterIndex) => (
          <Link key={chapter} href={`${base}/${chapter}`} prefetch={true} scroll={false}
            aria-label={`${chapterIndex + 1}. ${chapter}`}
            aria-current={chapterIndex === index ? "step" : undefined}>
            <progress max={100}
              value={chapterIndex < index || !next ? 100 : chapterIndex === index ? currentPercent : 0}
              aria-label={`Progresso do capítulo ${chapter}`}
              className="player-bar" />
            <span className="player-step-label">{["Números", "Linguagens", "Destaque", "Ritmo", "Resumo"][chapterIndex]}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
