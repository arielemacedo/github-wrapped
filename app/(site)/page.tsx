import Link from "next/link";

export default function Home() {
  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">Minha retrospectiva do GitHub</h1>
      <p className="mt-4">Este conteúdo vem do arquivo app/(site)/page.tsx.</p>
      <Link href="/ranking" className="mt-6 inline-block underline">
        Ver ranking →
      </Link>
      <div className="mt-4 flex flex-wrap gap-6">
        <Link href="/arielemacedo" className="underline">Ver exemplo: arielemacedo</Link>
        <Link href="/octocat" className="underline">Ver exemplo: octocat</Link>
      </div>
    </main>
  );
}
