import { getReactionCounts } from "@/lib/reactions";
import { ReactionForm } from "./reaction-form";

export async function WrappedReactions({ wrappedId, usuario }: { wrappedId: string; usuario: string }) {
  const counts = await getReactionCounts(wrappedId, usuario);
  return <ReactionForm usuario={usuario} counts={counts} />;
}
