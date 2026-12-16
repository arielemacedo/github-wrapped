import { revalidateTag } from "next/cache";
import { WRAPPED_YEAR } from "@/lib/config";
import { getWrapped, incrementWrappedViews } from "@/lib/wrapped";

export async function POST(_request: Request, { params }: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;
  try {
    const wrapped = await getWrapped(usuario, WRAPPED_YEAR);
    if (!wrapped) return Response.json({ error: "Retrospectiva não encontrada" }, { status: 404 });

    await incrementWrappedViews(wrapped.id);
    revalidateTag(`wrapped-${wrapped.username}`, { expire: 0 });
    revalidateTag("ranking", { expire: 0 });
    return Response.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Não foi possível registrar a visualização" }, { status: 500 });
  }
}
