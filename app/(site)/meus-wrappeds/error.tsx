"use client";

import Link from "next/link";

export default function AccountError({ retry }: { error: unknown; retry: () => void }) {
  return <main className="route-page state-page"><h1>Não foi possível carregar sua conta</h1><p className="mt-4">Tente novamente em alguns instantes</p><button className="secondary-button mt-6" onClick={() => retry()}>Tentar de novo</button><Link href="/" className="back-link ml-6">Voltar ao início</Link></main>;
}
