"use client";

import NextImage from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";

type ShareImageProps = {
  shareUrl: string;
  username: string;
  year: number;
  name: string;
  avatarUrl?: string | null;
  repositoriesCount: number;
  followersCount: number;
  starsCount: number;
  topLanguage?: string | null;
  highlightName?: string | null;
};

function loadAvatar(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

async function renderWrappedCardBlob(props: ShareImageProps): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas indisponível");

  // Fundo escuro com gradiente roxo
  ctx.fillStyle = "#120d1a";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const glow = ctx.createRadialGradient(540, 180, 40, 540, 220, 620);
  glow.addColorStop(0, "rgba(168, 85, 247, 0.28)");
  glow.addColorStop(1, "rgba(18, 13, 26, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Borda do card
  ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(48, 48, 984, 1254, 40);
  ctx.stroke();

  // Cabeçalho
  ctx.fillStyle = "#c084fc";
  ctx.font = "600 26px system-ui, -apple-system, sans-serif";
  ctx.fillText(`GITHUB WRAPPED · ${props.year}`, 108, 136);

  // Avatar circular
  const avatarImg = props.avatarUrl ? await loadAvatar(props.avatarUrl) : null;
  const avatarX = 108;
  const avatarY = 188;
  const avatarSize = 148;
  ctx.save();
  ctx.beginPath();
  ctx.arc(avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  if (avatarImg) {
    ctx.drawImage(avatarImg, avatarX, avatarY, avatarSize, avatarSize);
  } else {
    ctx.fillStyle = "#7035a3";
    ctx.fillRect(avatarX, avatarY, avatarSize, avatarSize);
  }
  ctx.restore();

  // Nome e @usuario
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 48px system-ui, -apple-system, sans-serif";
  ctx.fillText(props.name, 288, 256, 660);

  ctx.fillStyle = "#b8adc8";
  ctx.font = "500 32px system-ui, -apple-system, sans-serif";
  ctx.fillText(`@${props.username}`, 288, 306, 660);

  // Métricas principais (3 colunas)
  const metrics = [
    { label: "Repositórios", value: props.repositoriesCount.toLocaleString("pt-BR") },
    { label: "Seguidores", value: props.followersCount.toLocaleString("pt-BR") },
    { label: "Estrelas", value: props.starsCount.toLocaleString("pt-BR") },
  ];

  const cardY = 420;
  const cardW = 272;
  const cardH = 220;
  metrics.forEach((item, index) => {
    const x = 108 + index * (cardW + 30);
    ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
    ctx.beginPath();
    ctx.roundRect(x, cardY, cardW, cardH, 24);
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#b8adc8";
    ctx.font = "500 24px system-ui, -apple-system, sans-serif";
    ctx.fillText(item.label, x + 28, cardY + 62);

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 64px system-ui, -apple-system, sans-serif";
    ctx.fillText(item.value, x + 28, cardY + 156, cardW - 56);
  });

  // Destaques
  const highlights = [
    { label: "Linguagem principal", value: props.topLanguage || "Não identificada" },
    { label: "Repositório destaque", value: props.highlightName || "Nenhum repositório público" },
  ];

  highlights.forEach((item, index) => {
    const y = 700 + index * 190;
    ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
    ctx.beginPath();
    ctx.roundRect(108, y, 864, 160, 24);
    ctx.fill();

    ctx.fillStyle = "#c084fc";
    ctx.font = "600 22px system-ui, -apple-system, sans-serif";
    ctx.fillText(item.label, 140, y + 58);

    ctx.fillStyle = "#ffffff";
    ctx.font = "600 38px system-ui, -apple-system, sans-serif";
    ctx.fillText(item.value, 140, y + 116, 800);
  });

  // Rodapé
  ctx.fillStyle = "#8e82a3";
  ctx.font = "500 24px system-ui, -apple-system, sans-serif";
  ctx.fillText(props.shareUrl, 108, 1230, 864);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Não foi possível gerar a imagem"));
    }, "image/png");
  });
}

function subscribeNoop() {
  return () => {};
}

function getCanShareFilesSnapshot() {
  if (typeof navigator === "undefined" || typeof navigator.canShare !== "function") return false;
  try {
    const probe = new File([""], "probe.png", { type: "image/png" });
    return navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
}

export function ShareImageActions(props: ShareImageProps) {
  const [preview, setPreview] = useState<{ url: string; blob: Blob } | null>(null);
  const [previewError, setPreviewError] = useState(false);
  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | undefined;
    renderWrappedCardBlob(props).then((blob) => {
      if (cancelled) return;
      objectUrl = URL.createObjectURL(blob);
      setPreview({ url: objectUrl, blob });
    }).catch(() => { if (!cancelled) setPreviewError(true); });
    return () => { cancelled = true; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [props]);
  const [busy, setBusy] = useState(false);
  const canShareFiles = useSyncExternalStore(subscribeNoop, getCanShareFilesSnapshot, () => false);
  const [status, setStatus] = useState("");

  async function handleDownload() {
    setBusy(true);
    setStatus("");
    try {
      const blob = preview?.blob ?? await renderWrappedCardBlob(props);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `github-wrapped-${props.username}-${props.year}.png`;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatus("Download iniciado.");
    } catch {
      setStatus("Não foi possível gerar a imagem.");
    } finally {
      setBusy(false);
    }
  }

  async function handleNativeShare() {
    setBusy(true);
    setStatus("");
    try {
      const blob = preview?.blob ?? await renderWrappedCardBlob(props);
      const file = new File([blob], `github-wrapped-${props.username}-${props.year}.png`, { type: "image/png" });
      await navigator.share({
        title: `GitHub Wrapped ${props.year} — @${props.username}`,
        text: `Confira minha retrospectiva: ${props.shareUrl}`,
        files: [file],
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setStatus("Não foi possível abrir o compartilhamento do aparelho.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="share-image-actions">
      <div className="share-image-preview">
        {preview ? <NextImage unoptimized src={preview.url} alt={`Imagem da retrospectiva de ${props.name}, edição ${props.year}`} width={1080} height={1350} />
          : <p role="status">{previewError ? "Não foi possível preparar a prévia" : "Preparando imagem…"}</p>}
      </div>
      <div className="share-image-buttons">
        <button
          type="button"
          onClick={handleDownload}
          disabled={busy || !preview}
          aria-label="Baixar imagem"
          title="Baixar imagem"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
        </button>
        {canShareFiles && (
          <button
            type="button"
            onClick={handleNativeShare}
            disabled={busy || !preview}
            aria-label="Compartilhar imagem"
            title="Compartilhar imagem"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
          </button>
        )}
      </div>
      {status && <p className="share-image-status" role="status">{status}</p>}
    </div>
  );
}
