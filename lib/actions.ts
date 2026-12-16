"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { generateWrapped, getWrapped } from "./wrapped";
import { WRAPPED_YEAR } from "./config";
import { saveReaction } from "./reactions";
import { rememberWrapped } from "./auth";

export type ReactionState = { message: string };

export async function reagir(_previousState: ReactionState, formData: FormData): Promise<ReactionState> {
  const value = formData.get("usuario");
  const usuario = typeof value === "string" ? value.trim().toLowerCase() : "";
  const kind = formData.get("kind");

  if (!/^[a-zA-Z0-9-]{1,39}$/.test(usuario) ||
      (kind !== "fogo" && kind !== "palmas" && kind !== "uau")) {
    return { message: "Usuário ou reação inválidos" };
  }

  try {
    const wrapped = await getWrapped(usuario, WRAPPED_YEAR);
    if (!wrapped) return { message: "Retrospectiva não encontrada" };
    await saveReaction(wrapped.id, kind);
  } catch {
    return { message: "Não foi possível registrar a reação. Tente novamente" };
  }

  updateTag(`wrapped-${usuario}`);
  updateTag("ranking");
  return { message: "Reação registrada" };
}

export type GenerateWrappedState = {
  message: string;
  usuario: string;
};

export type UpdateWrappedState = { message: string };

export async function atualizarWrapped(
  _previousState: UpdateWrappedState,
  formData: FormData,
): Promise<UpdateWrappedState> {
  const value = formData.get("usuario");
  const usuario = typeof value === "string" ? value.trim().toLowerCase() : "";

  if (!/^[a-zA-Z0-9-]{1,39}$/.test(usuario)) {
    return { message: "Usuário inválido para atualização" };
  }

  try {
    const existing = await getWrapped(usuario, WRAPPED_YEAR);
    if (!existing) return { message: "Gere a retrospectiva pela página inicial antes de atualizar" };

    updateTag(`github-${usuario}`);
    const githubLogin = existing.data.profile.login.toLowerCase();
    if (githubLogin !== usuario) updateTag(`github-${githubLogin}`);
    const wrapped = await generateWrapped(usuario, WRAPPED_YEAR);
    if (!wrapped) return { message: "Usuário não encontrado no GitHub; os dados salvos foram mantidos" };

    updateTag(`wrapped-${usuario}`);
    if (wrapped.username !== usuario) updateTag(`wrapped-${wrapped.username}`);
    updateTag("ranking");
    return { message: "Retrospectiva atualizada" };
  } catch {
    return { message: "Não foi possível atualizar agora. Tente novamente" };
  }
}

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
    if (wrapped) await rememberWrapped(wrapped.username, WRAPPED_YEAR);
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
