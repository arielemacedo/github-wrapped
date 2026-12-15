import Link from "next/link";

export default function ChapterNotFound() {
  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">Capítulo não encontrado</h1>
      <p className="mt-4">Confira o endereço ou escolha um dos capítulos na navegação acima.</p>
      <Link href="/" className="mt-6 inline-block underline">← Voltar ao início</Link>
    </main>
  );
}
