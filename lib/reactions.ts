import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getSupabase } from "./supabase";

export type ReactionKind = "fogo" | "palmas" | "uau";
export type ReactionCounts = Record<ReactionKind, number>;

export async function getReactionCounts(wrappedId: string, usuario: string): Promise<ReactionCounts> {
  "use cache";
  cacheLife("minutes");
  cacheTag(`reactions-${usuario.toLowerCase()}`);

  const kinds: ReactionKind[] = ["fogo", "palmas", "uau"];
  const results = await Promise.all(kinds.map(async (kind) => {
    const { count, error } = await getSupabase().from("reactions")
      .select("id", { count: "exact", head: true })
      .eq("wrapped_id", wrappedId).eq("kind", kind);
    if (error) throw new Error("Não foi possível carregar as reações");
    return count ?? 0;
  }));

  return { fogo: results[0], palmas: results[1], uau: results[2] };
}

export async function saveReaction(wrappedId: string, kind: ReactionKind): Promise<void> {
  const { error } = await getSupabase().from("reactions").insert({ wrapped_id: wrappedId, kind });
  if (error) throw new Error("Não foi possível salvar a reação");
}
