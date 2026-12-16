import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthClient, getCurrentUser } from "@/lib/auth";
import { AuthForm } from "@/components/auth-form";

type SavedEntry = {
  created_at: string;
  wrapped: { id: string; username: string; year: number; views: number } | null;
};

async function MyWrappeds() {
  const user = await getCurrentUser();
  if (!user) redirect("/entrar");
  const client = await getAuthClient();
  const entries: SavedEntry[] = [];
  for (let offset = 0; ; offset += 100) {
    const { data, error } = await client.from("user_wrappeds")
      .select("created_at, wrapped(id, username, year, views)")
      .eq("user_id", user.id).order("created_at", { ascending: false })
      .order("wrapped_id").range(offset, offset + 99).returns<SavedEntry[]>();
    if (error) throw new Error("Não foi possível carregar suas retrospectivas");
    entries.push(...(data ?? []));
    if (!data || data.length < 100) break;
  }

  return (
    <>
      <div className="account-heading">
        <div><p className="eyebrow">Sua conta</p><h1>Meus Wrappeds</h1></div>
        <AuthForm logout />
      </div>
      <p className="page-description">As retrospectivas que você gerou enquanto estava conectada</p>
      {entries.length ? <ul className="account-list">
        {entries.map(({ wrapped }) => wrapped && (
          <li key={wrapped.id}>
            <Link href={`/${encodeURIComponent(wrapped.username)}`}>
              <span>@{wrapped.username}<small>{wrapped.year} · {wrapped.views.toLocaleString("pt-BR")} visualizações</small></span>
              <span aria-hidden="true">↗</span>
            </Link>
          </li>
        ))}
      </ul> : <div className="auth-card account-empty"><h2>Sua primeira retrospectiva começa aqui</h2><p>Gere um Wrapped pela página inicial e ele aparecerá nesta lista</p></div>}
      <Link href="/" className="primary-button">Gerar retrospectiva →</Link>
    </>
  );
}

export default function MyWrappedsPage() {
  return <main className="route-page account-page"><Suspense fallback={<p className="loading-state">Carregando suas retrospectivas…</p>}><MyWrappeds /></Suspense></main>;
}
