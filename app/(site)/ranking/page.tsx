import Link from "next/link";

export default function Ranking() {
  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">Ranking</h1>
      <p className="mt-4">Aqui aparecerão os Wrappeds mais vistos e mais reagidos.</p>
      <Link href="/" className="mt-6 inline-block underline">
        ← Voltar ao início
      </Link>
    </main>
  );
}
