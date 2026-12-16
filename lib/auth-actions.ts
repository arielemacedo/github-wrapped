"use server";

import { redirect } from "next/navigation";
import { getAuthClient } from "./auth";

export type AuthState = { message: string };

export async function entrarComGitHub(): Promise<AuthState> {
  let destination: string;
  try {
    const siteUrl = process.env.SITE_URL;
    if (!siteUrl) return { message: "O login ainda precisa ser configurado" };
    const client = await getAuthClient();
    const { data, error } = await client.auth.signInWithOAuth({
      provider: "github",
      options: { redirectTo: new URL("/auth/callback", siteUrl).href },
    });
    if (error || !data.url) return { message: "Não foi possível iniciar o login. Tente novamente" };
    destination = data.url;
  } catch {
    return { message: "Não foi possível iniciar o login. Confira a configuração do projeto" };
  }
  redirect(destination);
}

export async function sair(): Promise<AuthState> {
  try {
    const client = await getAuthClient();
    const { error } = await client.auth.signOut({ scope: "local" });
    if (error) return { message: "Não foi possível sair. Tente novamente" };
  } catch {
    return { message: "Não foi possível sair. Tente novamente" };
  }
  redirect("/");
}
