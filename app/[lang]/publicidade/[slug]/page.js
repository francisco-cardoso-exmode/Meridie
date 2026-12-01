import L from "@/components/L";
import { notFound } from "next/navigation";
import Reveal from "@/components/Reveal";
import Foto from "@/components/Foto";
import MarcaGaleria from "@/components/MarcaGaleria";
import ContactForm from "@/components/ContactForm";
import AvisoPrevisualizacao from "@/components/AvisoPrevisualizacao";
import { anuncioBySlug } from "@/lib/anuncios";
import { hrefParceiro, temPagina } from "@/lib/parceiros";
import { emPrevisualizacao } from "@/lib/previsualizacao";
import { t, tf } from "@/lib/i18n";
import { metaPagina, metaNaoEncontrado } from "@/lib/seo";
import { traduzDoc } from "@/lib/i18n/conteudo";

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  return [];
}

// Parceiro com página: ativo (ou em pré-visualização no backoffice) e com descrição ou fotos.
async function parceiro(slug, lang) {
  const a = traduzDoc(await anuncioBySlug(slug), lang);
  if (!a || !temPagina(a)) return null;
  if (a.ativo === false && !(await emPrevisualizacao())) return null;
  return a;
}

export async function generateMetadata({ params }) {
  const { slug, lang } = await params;
  const a = await parceiro(slug, lang);
  if (!a) return metaNaoEncontrado(lang, t(lang, "Parceiro não encontrado"));
  const meta = metaPagina(lang, hrefParceiro(a.slug), {
    titulo: tf(lang, "{nome} — parceiro Meridie", { nome: a.titulo }),
    descricao: a.texto || a.descricao.slice(0, 160),
    imagem: a.imagens?.[0] || a.imagem || undefined,
  });
  return a.ativo === false ? { ...meta, robots: { index: false, follow: false } } : meta;
}

export default async function PaginaParceiro({ params }) {
  const { slug, lang } = await params;
  const T = (x) => t(lang, x);
  const a = await parceiro(slug, lang);
  if (!a) notFound();
  const fotos = a.imagens?.length ? a.imagens : a.imagem ? [a.imagem] : [];
  const paragrafos = (a.descricao || "").split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const externo = a.url && /^https?:\/\//.test(a.url);

  return (
    <div className="parceiro-pagina">
      {a.ativo === false && <AvisoPrevisualizacao caminho={hrefParceiro(a.slug)} editar={`/admin/publicidade/${encodeURIComponent(a.slug)}`} />}
      <section className="page-hero">
        <div className="container parceiro-hero">
          <div>
            <L href="/publicidade" className="marca-voltar">{T("← Todos os parceiros")}</L>
            <span className="eyebrow">
              {[a.categoria && T(a.categoria), a.cidade].filter(Boolean).join(" · ") || T("Parceiro Meridie")}
            </span>
            <h1>{a.titulo}</h1>
            {a.texto && <p>{a.texto}</p>}
            <a href="#reservar" className="btn btn-primary" style={{ marginTop: 22 }}>
              {T("Reservar através da Meridie")}
            </a>
          </div>
          {a.logo && (
            <div className="parceiro-logo">
              <Foto src={a.logo} alt={tf(lang, "Logótipo {nome}", { nome: a.titulo })} width={360} height={360} sizes="220px" />
            </div>
          )}
        </div>
      </section>

      <section>
        <div className="container parceiro-corpo">
          {fotos.length > 0 && (
            <div>
              <MarcaGaleria imagens={fotos} nome={a.titulo} />
            </div>
          )}
          <div className="parceiro-texto">
            {paragrafos.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            {a.servicos?.length > 0 && (
              <>
                <h2>{T("Serviços")}</h2>
                <ul className="parceiro-servicos">
                  {a.servicos.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </>
            )}
            {a.vantagem && (
              <p className="pub-vantagem">
                <strong>{T("Vantagem Meridie:")}</strong> {a.vantagem}
              </p>
            )}
            {a.url && (
              <p>
                <a href={a.url} target={externo ? "_blank" : undefined} rel="noopener" className="admin-link">
                  {T("Site do parceiro ↗")}
                </a>
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="bg-soft" id="reservar">
        <div className="container parceiro-reserva">
          <Reveal className="section-head">
            <span className="eyebrow">{T("Reserva connosco")}</span>
            <h2>{tf(lang, "Reservar {nome} através da Meridie", { nome: a.titulo })}</h2>
            <p>
              {T("Diz-nos as datas, quantas pessoas são e o que gostavas de fazer. Tratamos da reserva e acompanhamos-te desde o primeiro contacto até ao fim da viagem.")}
            </p>
          </Reveal>
          <ContactForm assuntoInicial={tf(lang, "Reserva — {nome}", { nome: a.titulo })} origem="parceiro" />
        </div>
      </section>
    </div>
  );
}
