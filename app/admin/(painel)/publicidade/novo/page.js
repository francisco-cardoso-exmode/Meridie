import Link from "next/link";
import AnuncioForm from "@/components/admin/AnuncioForm";
import { allRegioes } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Novo parceiro" };

export default async function NovoAnuncio() {
  const regioes = await allRegioes().catch(() => []);
  return (
    <div className="admin-container">
      <Link href="/admin/publicidade" className="admin-back">← Voltar</Link>
      <h1>Novo parceiro</h1>
      <AnuncioForm regioes={regioes.map(({ slug, nome, pais }) => ({ slug, nome, pais }))} />
    </div>
  );
}
