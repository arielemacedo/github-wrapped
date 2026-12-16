"use client";

import { useActionState } from "react";
import { reagir } from "@/lib/actions";
import type { ReactionCounts } from "@/lib/reactions";

export function ReactionForm({ usuario, counts }: { usuario: string; counts: ReactionCounts }) {
  const [state, formAction, pending] = useActionState(reagir, { message: "" });

  return (
    <form action={formAction} className="mt-6 space-y-3" aria-busy={pending}>
      <input type="hidden" name="usuario" value={usuario} />
      <fieldset disabled={pending}>
        <legend className="font-bold">Reaja à retrospectiva</legend>
        <div className="mt-3 flex flex-wrap gap-3">
          <button type="submit" name="kind" value="fogo" className="rounded border p-3 disabled:opacity-60" aria-label={`Fogo: ${counts.fogo} reações`}>🔥 Fogo · {counts.fogo.toLocaleString("pt-BR")}</button>
          <button type="submit" name="kind" value="palmas" className="rounded border p-3 disabled:opacity-60" aria-label={`Palmas: ${counts.palmas} reações`}>👏 Palmas · {counts.palmas.toLocaleString("pt-BR")}</button>
          <button type="submit" name="kind" value="uau" className="rounded border p-3 disabled:opacity-60" aria-label={`Uau: ${counts.uau} reações`}>😮 Uau · {counts.uau.toLocaleString("pt-BR")}</button>
        </div>
      </fieldset>
      <p role="status" aria-live="polite">{pending ? "Registrando reação…" : state.message}</p>
    </form>
  );
}
