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
    <form onSubmit={copyLink} className="share-form">
      <label htmlFor="share-link" className="block font-medium">Link da retrospectiva</label>
      <div className="share-link-row">
      <input
        ref={input}
        id="share-link"
        type="text"
        readOnly
        defaultValue={path}
        onFocus={(event) => event.currentTarget.select()}
        className="share-input"
      />
      <button type="submit" disabled={pending} className="share-copy-button" aria-label={pending ? "Copiando link" : "Copiar link"} title="Copiar link">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/></svg>
      </button>
      </div>
      <p role="status" aria-live="polite">{message}</p>
    </form>
  );
}
