"use client";

import { useEffect, useRef } from "react";

export function ViewTracker({ usuario }: { usuario: string }) {
  const registeredUser = useRef<string | null>(null);

  useEffect(() => {
    if (registeredUser.current === usuario) return;
    registeredUser.current = usuario;

    void fetch(`/api/wrapped/${encodeURIComponent(usuario)}/view`, {
      method: "POST",
      keepalive: true,
    }).catch(() => {
      // Uma falha na contagem não deve interromper a retrospectiva
    });
  }, [usuario]);

  return null;
}
