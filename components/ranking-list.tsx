import Link from "next/link";
import type { RankingEntry } from "@/lib/ranking";

export function RankingList({ entries, metric, appearance = "plain" }: {
  entries: RankingEntry[];
  metric: "views" | "reactions";
  appearance?: "plain" | "home";
}) {
  if (entries.length === 0) return <p className="mt-2">Nenhuma retrospectiva gerada nesta edição ainda</p>;

  return (
    <ol className={appearance === "home" ? "home-ranking-list" : "mt-4 list-inside list-decimal space-y-3"}>
      {entries.map((entry, index) => appearance === "home" ? (
        <li key={entry.username}>
          <Link href={`/${encodeURIComponent(entry.username)}`}>
            <span className="home-ranking-position">{String(index + 1).padStart(2, "0")}</span>
            <span className="home-ranking-username">@{entry.username}</span>
            <span className="home-ranking-total">{entry.total.toLocaleString("pt-BR")} {metric === "views" ? entry.total === 1 ? "visualização" : "visualizações" : entry.total === 1 ? "reação" : "reações"}</span>
            <span aria-hidden="true">↗</span>
          </Link>
        </li>
      ) : (
        <li key={entry.username}>
          <Link href={`/${encodeURIComponent(entry.username)}`} className="underline">@{entry.username}</Link>
          {" — "}{entry.total.toLocaleString("pt-BR")} {metric === "views"
            ? entry.total === 1 ? "visualização" : "visualizações"
            : entry.total === 1 ? "reação" : "reações"}
        </li>
      ))}
    </ol>
  );
}
