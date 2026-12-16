"use client";

import { useEffect, useRef, useState } from "react";

export function ShareLinkForm({ path }: { path: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (input.current) input.current.value = new URL(path, window.location.origin).href;
  }, [path]);

  async function copyLink(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");

    try {
      const url = new URL(path, window.location.origin).href;
      await navigator.clipboard.writeText(url);
      setMessage("Link copiado");
    } catch {
      input.current?.focus();
      input.current?.select();
      setMessage("Não foi possível copiar automaticamente. Copie o link selecionado acima");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={copyLink} className="mt-6 space-y-3">
      <label htmlFor="share-link" className="block font-medium">Link da retrospectiva</label>
      <input
        ref={input}
        id="share-link"
        type="text"
        readOnly
        defaultValue={path}
        onFocus={(event) => event.currentTarget.select()}
        className="block w-full rounded border p-3"
      />
      <button type="submit" disabled={pending} className="rounded bg-purple-900 px-4 py-3 text-white disabled:opacity-60">
        {pending ? "Copiando…" : "Copiar link"}
      </button>
      <p role="status" aria-live="polite">{message}</p>
    </form>
  );
}
