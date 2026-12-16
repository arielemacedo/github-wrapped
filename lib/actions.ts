"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { generateWrapped } from "./wrapped";
import { WRAPPED_YEAR } from "./config";

export type GenerateWrappedState = {
  message: string;
  usuario: string;
};

export async function gerarWrapped(
  _previousState: GenerateWrappedState,
  formData: FormData,
): Promise<GenerateWrappedState> {
  const value = formData.get("usuario");
  const usuario = typeof value === "string" ? value.trim() : "";

  if (!/^[a-zA-Z0-9-]{1,39}$/.test(usuario)) {
    return {
      message: "Informe um usuário com até 39 caracteres, usando letras, números ou hífen",
      usuario,
    };
  }

  let wrapped;
  try {
    wrapped = await generateWrapped(usuario, WRAPPED_YEAR);
  } catch {
    return {
      message: "Não foi possível gerar a retrospectiva agora. Tente novamente",
      usuario,
    };
  }

  if (!wrapped) {
    return { message: "Usuário não encontrado no GitHub", usuario };
  }

  updateTag(`wrapped-${wrapped.username}`);
  updateTag("ranking");
  redirect(`/${encodeURIComponent(wrapped.username)}`);
}
