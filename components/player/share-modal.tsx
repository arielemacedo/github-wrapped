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
      className="share-dialog"
      onCancel={(event) => { event.preventDefault(); router.back(); }}>
      <button type="button" className="modal-close" aria-label="Fechar" onClick={() => router.back()}>
        <span aria-hidden="true">×</span>
      </button>
      {children}
    </dialog>
  );
}
