import Link from "next/link";
import type { RankingEntry } from "@/lib/ranking";

export function RankingList({ entries, metric }: {
  entries: RankingEntry[];
  metric: "views" | "reactions";
}) {
  if (entries.length === 0) return <p className="mt-2">Nenhuma retrospectiva gerada nesta edição ainda</p>;

  return (
    <ol className="mt-4 list-inside list-decimal space-y-3">
      {entries.map((entry) => (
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
