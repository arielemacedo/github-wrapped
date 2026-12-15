import { Suspense } from "react";

export default function UserLayout({ children, modal }: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  return (
    <Suspense fallback={<p className="p-8" role="status">Carregando…</p>}>
      {children}
      {modal}
    </Suspense>
  );
}
