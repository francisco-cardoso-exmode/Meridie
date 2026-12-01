import Link from "next/link";
import { notFound } from "next/navigation";
import AnuncioForm from "@/components/admin/AnuncioForm";
import { anuncioBySlug } from "@/lib/anuncios";
import AvisoSemBase from "@/components/admin/AvisoSemBase";
import { leAdmin } from "@/lib/leituraAdmin";
import { allRegioes } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Editar parceiro" };

export default async function EditarAnuncio({ params }) {
  const { slug } = await params;
  const { dados: a, semBase } = await leAdmin(() => anuncioBySlug(slug, { estrito: true }), null);
  if (semBase) {
    return (
      <div className="admin-container">
        <Link href="/admin/publicidade" className="admin-back">← Voltar</Link>
        <AvisoSemBase />
      </div>
    );
  }
  if (!a) notFound();
  const regioes = await allRegioes().catch(() => []);
  return (
    <div className="admin-container">
      <Link href="/admin/publicidade" className="admin-back">← Voltar</Link>
      <h1>Editar — {a.titulo}</h1>
      <AnuncioForm initial={a} regioes={regioes.map(({ slug, nome, pais }) => ({ slug, nome, pais }))} />
    </div>
  );
}
