import L from "@/components/L";
import { empreendimentoBySlug, regiaoDoEmpreendimento } from "@/lib/store";
import { referenciaDe, PAIS_LABEL } from "@/lib/empreendimentos";
import { formataArea } from "@/lib/area";
import { comparaveis, zonaLabel, cidadeLabel } from "@/lib/compare";
import PrecoDual from "@/components/PrecoDual";
import CompareAnalysis from "@/components/compare/CompareAnalysis";
import Track from "@/components/Track";
import { t, tf } from "@/lib/i18n";
import { metaPagina } from "@/lib/seo";
import { traduzDoc, traduzLista } from "@/lib/i18n/conteudo";
import Foto from "@/components/Foto";
import { formataIntervalo, formataQuartos } from "@/lib/intervalo";
import { normalizaTipologia, indisponivel, ETIQUETA } from "@/lib/tipologias";

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return metaPagina(lang, "/comparar", {
    titulo: t(lang, "Comparar empreendimentos"),
    descricao: t(lang, "Compare dois empreendimentos do mesmo país lado a lado — preço, tipologias, área e a zona (o que ver, transportes, distâncias)."),
    // Combinações infinitas de ?a=&b= — não indexar (e fora do sitemap).
    indexar: false,
  });
}

const lista = (arr) => (Array.isArray(arr) && arr.length ? arr : null);

// Tipologias podem vir como texto ("T2") ou objeto ({ nome, area, preco }).
function tipologiasTxt(e, lang) {
  if (!Array.isArray(e.tipologias) || !e.tipologias.length) return "—";
  return (
    e.tipologias
      .map(normalizaTipologia)
      .filter(Boolean)
      .map((x) => (indisponivel(x) ? `${x.nome} (${t(lang, ETIQUETA[x.disponibilidade])})` : x.nome))
      .filter(Boolean)
      .join(", ") || "—"
  );
}

// Empreendimentos despublicados não entram no comparador.
const publicado = (e) => (e && e.publicado !== false ? e : null);

export default async function CompararPage({ params, searchParams }) {
  const { lang } = await params;
  const T = (x) => t(lang, x);
  const sp = (await searchParams) || {};
  const a = traduzDoc(publicado(await empreendimentoBySlug(sp.a)), lang);
  const b = traduzDoc(publicado(await empreendimentoBySlug(sp.b)), lang);

  if (!a || !b || a.slug === b.slug) {
    return (
      <div className="pagina-area">
        <div className="container" style={{ padding: "60px 0" }}>
          <h1>{T("Comparador")}</h1>
          <p className="muted">
            {T("Escolhe")}{" "}<strong>{T("dois")}</strong>{" "}{T("empreendimentos do mesmo país para comparar. Em cada cartão tens o botão")}{" "}<em>= ({T("Comparar")})</em>.
          </p>
          <L href="/empreendimentos" className="btn btn-primary" style={{ marginTop: 16 }}>
            {T("Ver empreendimentos")}
          </L>
        </div>
      </div>
    );
  }

  if (!comparaveis(a, b)) {
    return (
      <div className="pagina-area">
        <div className="container" style={{ padding: "60px 0" }}>
          <h1>{T("Comparador")}</h1>
          <p className="muted">
            {T("Só dá para comparar dois empreendimentos do")}{" "}<strong>{T("mesmo país")}</strong>.
            <br />
            {tf(lang, "{a} ({pa}) e {b} ({pb}) são de países diferentes.", {
              a: a.nome,
              pa: T(PAIS_LABEL[a.pais] || a.pais),
              b: b.nome,
              pb: T(PAIS_LABEL[b.pais] || b.pais),
            })}
          </p>
          <L href="/empreendimentos" className="btn btn-primary" style={{ marginTop: 16 }}>
            {T("Voltar aos empreendimentos")}
          </L>
        </div>
      </div>
    );
  }

  // Contexto da zona só faz sentido quando os dois são da MESMA cidade.
  const mesmaCidade = (a.cidade || "") === (b.cidade || "");
  const regiao = mesmaCidade ? traduzDoc(await regiaoDoEmpreendimento(a), lang) : null;

  const linhas = [
    { k: "Referência", v: (x) => `${T("Ref.")} ${referenciaDe(x)}` },
    { k: "Zona / bairro", v: (x) => x.zona || "—" },
    { k: "Tipologia", v: (x) => T(x.tipo) || "—" },
    { k: "Estado", v: (x) => T(x.estado) || "—" },
    { k: "Finalidade", v: (x) => T(x.finalidade) || "—" },
    // Número ou intervalo ("1–3").
    { k: "Quartos", v: (x) => formataQuartos(x.quartos) || "—" },
    { k: "Casas de banho", v: (x) => formataIntervalo(x.casasBanho) || "—" },
    { k: "Área", v: (x) => (formataArea(x.area, lang) ? `${formataArea(x.area, lang)} m²` : "—") },
    { k: "Tipologias", v: (x) => tipologiasTxt(x, lang) },
  ];

  return (
    <div className="pagina-area">
      <Track tipo="comparacao" valor={`${a.slug}|${b.slug}`} />
      <div className="container comparador">
        <nav className="breadcrumb" style={{ marginBottom: 8 }}>
          <L href="/empreendimentos">{T("Empreendimentos")}</L>{" "}{T("· Comparar")}
        </nav>
        <p className="comp-zona">
          {T("Comparação")}{" "}
          {mesmaCidade ? (
            <>
              {T("em")}{" "}<strong>{cidadeLabel(a)}</strong>
            </>
          ) : (
            <>
              {T("entre")}{" "}<strong>{cidadeLabel(a)}</strong> {T("e")} <strong>{cidadeLabel(b)}</strong>
            </>
          )}{" "}
          · {T(PAIS_LABEL[a.pais] || a.pais)}
        </p>

        {/* Cabeçalho: os dois empreendimentos com o símbolo = no meio */}
        <div className="comp-head">
          {[a, b].map((x, i) => (
            <div className="comp-card" key={x.slug}>
              <L href={`/empreendimentos/${x.slug}`} className="comp-img">
                {x.imagens?.[0] && <Foto src={x.imagens[0]} alt={x.nome} width={640} height={400} sizes="(max-width: 700px) 50vw, 560px" />}
              </L>
              <h2>{x.nome}</h2>
              <div className="comp-preco">
                <PrecoDual preco={x.preco} moeda={x.moeda} tipo={x.precoTipo} max={x.precoMax} />
              </div>
              {i === 0 && <span className="comp-eq" aria-hidden>=</span>}
            </div>
          ))}
        </div>

        {/* Tabela comparativa */}
        <div className="comp-tabela">
          {linhas.map((l) => (
            <div className="comp-row" key={l.k}>
              <div className="comp-cell">{l.v(a)}</div>
              <div className="comp-key">{T(l.k)}</div>
              <div className="comp-cell">{l.v(b)}</div>
            </div>
          ))}
        </div>

        {/* Características de cada um */}
        <div className="comp-listas">
          {[a, b].map((x) => (
            <div key={x.slug}>
              <h3>{x.nome}</h3>
              {lista(x.caracteristicas) ? (
                <ul className="comp-feats">
                  {x.caracteristicas.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              ) : (
                <p className="muted">{T("Sem características listadas.")}</p>
              )}
            </div>
          ))}
        </div>

        {/* Contexto da zona (escolas, espaços, transportes, distâncias) */}
        {regiao &&
          (lista(regiao.oQueVer) ||
            lista(regiao.transportes) ||
            lista(regiao.distancias)) && (
            <div className="comp-zona-box">
              <h3>{T("A zona")} — {zonaLabel(a)}</h3>
              <div className="comp-zona-grid">
                {lista(regiao.oQueVer) && (
                  <div>
                    <h4>{T("O que ver / espaços")}</h4>
                    <ul>
                      {regiao.oQueVer.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {lista(regiao.transportes) && (
                  <div>
                    <h4>{T("Transportes & acessos")}</h4>
                    <ul>
                      {regiao.transportes.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {lista(regiao.distancias) && (
                  <div>
                    <h4>{T("Distâncias")}</h4>
                    <ul>
                      {regiao.distancias.map((d) => (
                        <li key={d.local}>
                          {d.local} — {d.km} km
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              {regiao.slug && (
                <L href={`/regioes/${regiao.slug}`} className="admin-link">
                  {T("Ver página da zona ↗")}
                </L>
              )}
            </div>
          )}

        {/* Análise inteligente (IA) */}
        <CompareAnalysis a={a.slug} b={b.slug} nomeA={a.nome} nomeB={b.nome} />
      </div>
    </div>
  );
}
