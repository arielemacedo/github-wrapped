"use client";

import { useActionState } from "react";
import { gerarWrapped } from "@/lib/actions";

export function GenerateWrappedForm() {
  const [state, formAction, pending] = useActionState(gerarWrapped, {
    message: "",
    usuario: "",
  });

  return (
    <form action={formAction} className="generate-form" aria-busy={pending}>
      <label htmlFor="usuario">Seu usuário do GitHub</label>
      <div className="input-row">
      <div className="username-field"><span aria-hidden="true">@</span>
      <input
        id="usuario"
        name="usuario"
        type="text"
        defaultValue={state.usuario}
        placeholder="seu-usuario"
        required
        maxLength={39}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        readOnly={pending}
        aria-describedby="usuario-help gerar-message"
      />
      </div>
      <button
        type="submit"
        disabled={pending}
      >
        {pending ? "Gerando retrospectiva…" : "Gerar Wrapped"}
        {!pending && <span aria-hidden="true"> ↗</span>}
      </button>
      </div>
      <p id="usuario-help">Digite apenas o nome do usuário, sem @ ou link</p>
      <p id="gerar-message" className="generate-message" role="status" aria-live="polite">
        {pending ? "Buscando dados e salvando a retrospectiva…" : state.message}
      </p>
    </form>
  );
}
