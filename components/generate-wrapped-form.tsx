"use client";

import { useActionState } from "react";
import { gerarWrapped } from "@/lib/actions";

export function GenerateWrappedForm() {
  const [state, formAction, pending] = useActionState(gerarWrapped, {
    message: "",
    usuario: "",
  });

  return (
    <form action={formAction} className="mt-6 max-w-md space-y-3" aria-busy={pending}>
      <label htmlFor="usuario" className="block font-medium">Usuário do GitHub</label>
      <input
        id="usuario"
        name="usuario"
        type="text"
        defaultValue={state.usuario}
        placeholder="Ex.: arielemacedo"
        required
        maxLength={39}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        readOnly={pending}
        aria-describedby="usuario-help gerar-message"
        className="block w-full rounded border p-3"
      />
      <p id="usuario-help" className="text-sm">Digite apenas o nome do usuário, sem @ ou link</p>
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-purple-900 px-4 py-3 text-white disabled:opacity-60"
      >
        {pending ? "Gerando retrospectiva…" : "Gerar Wrapped"}
      </button>
      <p id="gerar-message" role="status" aria-live="polite">
        {pending ? "Buscando dados e salvando a retrospectiva…" : state.message}
      </p>
    </form>
  );
}
