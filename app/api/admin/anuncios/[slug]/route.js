import { atualizar, apagar } from "@/lib/crudAdmin";
import { erroParceiro } from "@/lib/parceiros";

export const dynamic = "force-dynamic";
// A tradução para inglês corre em segundo plano depois de responder.
export const maxDuration = 120;

export async function PUT(request, { params }) {
  return atualizar(request, params, "anuncios", { campoNome: "titulo", validar: erroParceiro });
}

export async function DELETE(request, { params }) {
  return apagar(params, "anuncios");
}
