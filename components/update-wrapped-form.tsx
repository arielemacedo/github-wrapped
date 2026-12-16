"use client";

import { useActionState } from "react";
import { atualizarWrapped } from "@/lib/actions";

export function UpdateWrappedForm({ usuario }: { usuario: string }) {
  const [state, formAction, pending] = useActionState(atualizarWrapped, { message: "" });

  return (
    <form action={formAction} className="update-form" aria-busy={pending}>
      <input type="hidden" name="usuario" value={usuario} />
      <button type="submit" disabled={pending} className="secondary-button">
        {pending ? "Atualizando…" : "Atualizar"}
      </button>
      <p className="text-sm">Busca dados novos no GitHub, preservando visualizações e reações</p>
      <p role="status" aria-live="polite">
        {pending ? "Buscando dados e atualizando a retrospectiva…" : state.message}
      </p>
    </form>
  );
}
