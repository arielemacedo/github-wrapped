"use client";

import { useActionState } from "react";
import { entrarComGitHub, sair } from "@/lib/auth-actions";
import { GitHubIcon } from "./github-icon";

export function AuthForm({ logout = false }: { logout?: boolean }) {
  const [state, formAction, pending] = useActionState(logout ? sair : entrarComGitHub, { message: "" });
  return (
    <form action={formAction} className="auth-form" aria-busy={pending}>
      <button className={logout ? "secondary-button" : "primary-button"} type="submit" disabled={pending}>
        {!logout && <GitHubIcon />}
        {pending ? "Aguarde…" : logout ? "Sair" : "Entrar com GitHub"}
      </button>
      <p role="status" aria-live="polite">{state.message}</p>
    </form>
  );
}
