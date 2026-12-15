import Link from "next/link";

export default function UserNotFound() {
  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">Usuário não encontrado</h1>
      <p className="mt-4">Confira o nome informado no endereço e tente novamente.</p>
      <Link href="/" className="mt-6 inline-block underline">← Voltar ao início</Link>
    </main>
  );
}
