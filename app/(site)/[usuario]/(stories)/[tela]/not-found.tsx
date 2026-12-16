import Link from "next/link";

export default function ChapterNotFound() {
  return (
    <main className="route-page state-page" data-story-error>
      <h1 className="text-3xl font-bold">Capítulo ou retrospectiva não encontrados</h1>
      <p className="mt-4">Confira o endereço, escolha um capítulo válido ou gere a retrospectiva pela página inicial.</p>
      <Link href="/" className="mt-6 inline-block underline">← Voltar ao início</Link>
    </main>
  );
}
