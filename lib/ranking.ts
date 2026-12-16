import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { WRAPPED_YEAR } from "./config";
import { getSupabase } from "./supabase";

export type RankingEntry = { username: string; total: number };

export async function getMostViewed(): Promise<RankingEntry[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("ranking");

  const { data, error } = await getSupabase().from("wrapped")
    .select("username, views").eq("year", WRAPPED_YEAR)
    .order("views", { ascending: false }).order("username")
    .limit(10).returns<{ username: string; views: number }[]>();

  if (error) throw new Error("Não foi possível carregar os mais vistos");
  return (data ?? []).map((entry) => ({ username: entry.username, total: entry.views }));
}

export async function getMostReacted(): Promise<RankingEntry[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("ranking");

  const entries: RankingEntry[] = [];
  const pageSize = 100;

  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await getSupabase().from("wrapped")
      .select("username, reactions(count)").eq("year", WRAPPED_YEAR)
      .order("username").range(offset, offset + pageSize - 1)
      .returns<{ username: string; reactions: { count: number }[] }[]>();

    if (error) throw new Error("Não foi possível carregar os mais reagidos");
    const page = data ?? [];
    entries.push(...page.map((entry) => ({
      username: entry.username,
      total: entry.reactions[0]?.count ?? 0,
    })));
    if (page.length < pageSize) break;
  }

  return entries.sort((a, b) => b.total - a.total || a.username.localeCompare(b.username, "en")).slice(0, 10);
}
