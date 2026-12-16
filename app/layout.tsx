import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GitHub Wrapped",
  description: "Projeto de retrospectiva do GitHub — Programação para Internet II.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <div className="site-shell">
        <a href="#conteudo" className="skip-link">Pular para o conteúdo</a>
        <header className="site-header">
            <Link href="/" className="brand" aria-label="GitHub Wrapped — início"><span className="brand-mark" aria-hidden="true">↗</span><span>github<span className="brand-light">wrapped</span></span></Link>
            <nav aria-label="Navegação principal">
              <Link href="/">Início</Link>
              <Link href="/ranking">Ranking ↗</Link>
              <Link href="/meus-wrappeds">Minha conta</Link>
            </nav>
        </header>
        <div id="conteudo" tabIndex={-1}>{children}</div>
        <footer className="site-footer"><span>Seu código conta uma história.</span><span>Feito com dados públicos do GitHub.</span></footer>
        </div>
      </body>
    </html>
  );
}
