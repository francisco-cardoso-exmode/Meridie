import MarketHero from "@/components/MarketHero";
import Reveal from "@/components/Reveal";
import RegionBanner from "@/components/RegionBanner";
import AnuncioCard from "@/components/AnuncioCard";
import L from "@/components/L";
import { allAnuncios } from "@/lib/anuncios";
import { cartaoRegiao } from "@/lib/regioes";
import ListingsExplorer from "@/components/ListingsExplorer";
import {
  allEmpreendimentos,
  allRegioes,
  zonasDe,
  tiposDe,
  finalidadesDe,
} from "@/lib/store";
import { getConteudo } from "@/lib/conteudo";
import { t, tf } from "@/lib/i18n";
import { metaPagina } from "@/lib/seo";
import { traduzDoc, traduzLista } from "@/lib/i18n/conteudo";
import { cartaoEmpreendimento } from "@/lib/empreendimentos";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return metaPagina(lang, "/brasil", {
    titulo: t(lang, "Investir no Brasil"),
    descricao: t(lang, "Empreendimentos selecionados no Brasil, com foco no Nordeste — Fortaleza, Cumbuco e Jericoacoara. Yields superiores à média europeia. Filtra por zona, tipo e finalidade."),
  });
}

export const revalidate = 60;

export default async function PaginaBrasil({ params }) {
  const { lang } = await params;
  const T = (x) => t(lang, x);
  const c = await getConteudo("brasil", lang);
  const empreendimentos = traduzLista(await allEmpreendimentos({ pais: "brasil" }), lang).map(cartaoEmpreendimento);
  const regioes = traduzLista(await allRegioes({ pais: "brasil", topo: true }), lang);
  const parceiros = traduzLista((await allAnuncios()).filter((a) => a.pais === "brasil"), lang);

  return (
    <>
      <MarketHero
        img="https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&w=1600&q=72"
        alt={T("Rio de Janeiro, Brasil")}
        eyebrow={c.heroEyebrow}
        titulo={c.heroTitulo}
      >
        {c.heroTexto}
      </MarketHero>

      <section style={{ paddingBottom: 40 }}>
        <div className="container">
          <Reveal className="section-head" style={{ marginBottom: 28 }}>
            <h2 style={{ fontSize: "1.6rem" }}>{c.porqueTitulo}</h2>
            <p>{c.porqueTexto}</p>
          </Reveal>
          <div className="region-grid">
            {regioes.map((r, i) => (
              <Reveal key={r.slug} delay={(i % 2) * 0.1}>
                <RegionBanner regiao={cartaoRegiao(r)} compact />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal>
            <ListingsExplorer
              empreendimentos={empreendimentos}
              zonas={zonasDe(empreendimentos)}
              tipos={tiposDe(empreendimentos)}
              finalidades={finalidadesDe(empreendimentos)}
              comBusca
            />
          </Reveal>
        </div>
      </section>
      {parceiros.length > 0 && (
        <section className="bg-soft">
          <div className="container">
            <Reveal className="section-head">
              <span className="eyebrow">{T("Parceiros no Brasil")}</span>
              <h2>{T("Quem trabalha connosco no destino")}</h2>
              <p>{T("Transfers, passeios e estadias com parceiros locais de confiança — reservados através da Meridie.")}</p>
            </Reveal>
            <div className="region-grid">
              {parceiros.map((a, i) => (
                <Reveal key={a.slug} delay={(i % 2) * 0.1}>
                  <AnuncioCard anuncio={a} />
                </Reveal>
              ))}
            </div>
            <p style={{ textAlign: "center", marginTop: 28 }}>
              <L href="/publicidade" className="btn btn-outline escuro">{T("Ver todos os parceiros")}</L>
            </p>
          </div>
        </section>
      )}
    </>
  );
}
