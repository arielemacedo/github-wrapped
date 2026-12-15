"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export function ShareModal({ children }: { children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => { if (element?.open) element.close(); };
  }, []);

  return (
    <dialog ref={dialog} aria-labelledby="share-title"
      className="fixed inset-0 m-auto max-h-[90dvh] w-[min(90vw,600px)] overflow-auto rounded-lg border bg-background p-8 text-foreground backdrop:bg-black/60"
      onCancel={(event) => { event.preventDefault(); router.back(); }}>
      <button type="button" className="mb-6 cursor-pointer underline" onClick={() => router.back()}>
        Fechar
      </button>
      {children}
    </dialog>
  );
}
