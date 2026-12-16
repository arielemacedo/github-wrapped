import Link from "next/link";

export default function UserNotFound() {
  return (
    <main className="route-page state-page">
      <h1 className="text-3xl font-bold">Retrospectiva não encontrada</h1>
      <p className="mt-4">Confira o nome no endereço ou gere a retrospectiva pela página inicial.</p>
      <Link href="/" className="mt-6 inline-block underline">← Voltar ao início</Link>
    </main>
  );
}
