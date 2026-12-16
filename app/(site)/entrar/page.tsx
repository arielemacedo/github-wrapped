import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getCurrentUser } from "@/lib/auth";

async function LoginContent({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const user = await getCurrentUser();
  if (user) redirect("/meus-wrappeds");
  const { erro } = await searchParams;
  return (
    <section className="auth-card">
      <p className="eyebrow">Sua conta</p>
      <h1>Suas retrospectivas, em um só lugar</h1>
      <p className="page-description">Entre com o GitHub para guardar as retrospectivas que você gerar em Meus Wrappeds</p>
      {erro && <p className="auth-feedback" role="alert">Não foi possível concluir o login. Tente novamente</p>}
      <AuthForm />
      <Link href="/" className="back-link">Continuar sem entrar →</Link>
    </section>
  );
}

export default function LoginPage(props: { searchParams: Promise<{ erro?: string }> }) {
  return <main className="route-page auth-page"><Suspense fallback={<p className="loading-state">Carregando…</p>}><LoginContent {...props} /></Suspense></main>;
}
