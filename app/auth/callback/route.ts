import { NextResponse } from "next/server";
import { getAuthClient } from "@/lib/auth";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  if (code) {
    try {
      const client = await getAuthClient();
      const { error } = await client.auth.exchangeCodeForSession(code);
      if (!error) return NextResponse.redirect(new URL("/meus-wrappeds", url.origin));
    } catch {
      // Erros do provedor não devem expor dados da sessão
    }
  }
  return NextResponse.redirect(new URL("/entrar?erro=oauth", url.origin));
}
