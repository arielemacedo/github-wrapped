import { WRAPPED_YEAR } from "@/lib/config";
import { getWrapped } from "@/lib/wrapped";

export async function GET(_request: Request, { params }: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;
  try {
    const wrapped = await getWrapped(usuario, WRAPPED_YEAR);
    if (!wrapped) return Response.json({ error: "Retrospectiva não encontrada" }, { status: 404 });
    return Response.json(wrapped, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Não foi possível carregar a retrospectiva" }, { status: 500 });
  }
}
