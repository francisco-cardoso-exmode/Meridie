"use client";

import L from "@/components/L";
import Icon from "@/components/Icon";
import PrecoDual from "@/components/PrecoDual";
import { referenciaDe } from "@/lib/empreendimentos";
import CompareToggle from "@/components/compare/CompareToggle";
import { useT } from "@/components/LangProvider";
import Foto from "@/components/Foto";
import { formataIntervalo, eUm, formataQuartos } from "@/lib/intervalo";
import { formataArea } from "@/lib/area";
import { formataEntrega } from "@/lib/entrega";

export default function EmpreendimentoCard({ e }) {
  const { t, lang } = useT();
  const area = formataArea(e.area, lang);
  // Entrega prevista (não se mostra num imóvel pronto).
  const entrega = e.estado === "Pronto" ? "" : formataEntrega(e.entrega, lang);
  // Número ou intervalo ("1–3"); vazio/0 não aparece.
  const quartos = e.tipo === "Terreno" ? "" : formataQuartos(e.quartos);
  const banhos = formataIntervalo(e.casasBanho);
  // O card inteiro é clicável através do link do título (::after estica-o por
  // cima do card) — assim o botão "Comparar" não fica dentro do <a>.
  return (
    <article className="prop-card">
      <div className="prop-media">
        {e.imagens?.[0] && (
          <Foto src={e.imagens[0]} alt={[e.nome, e.cidade].filter(Boolean).join(" — ")} fill sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 400px" />
        )}
        <div className="prop-badges">
          <span className="badge gold">{t(e.tipo)}</span>
          <span className="badge">{t(e.estado)}</span>
        </div>
        <CompareToggle e={e} />
      </div>
      <div className="prop-body">
        <div className="prop-loc">
          {e.cidade} · {e.zona}
          <span className="prop-ref">{t("Ref.")} {referenciaDe(e)}</span>
        </div>
        <h3>
          <L href={`/empreendimentos/${e.slug}`} className="prop-card-link">
            {e.nome}
          </L>
        </h3>
        <p className="prop-resumo">{e.resumo}</p>
        <div className="prop-specs">
          {quartos && (
            <span><Icon name="bed" size={16} /> {quartos === "T0" ? "T0" : `${quartos} ${eUm(e.quartos) ? t("quarto") : t("quartos")}`}</span>
          )}
          {banhos && <span><Icon name="bath" size={16} /> {banhos}</span>}
          {area && <span><Icon name="ruler" size={16} /> {area} m²</span>}
          {entrega && <span><Icon name="calendar" size={16} /> {t("Entrega")} {entrega}</span>}
        </div>
        <div className="prop-foot">
          <div className="prop-price">
            <PrecoDual preco={e.preco} moeda={e.moeda} tipo={e.precoTipo} max={e.precoMax} />
            <small>{t(e.finalidade)}</small>
          </div>
          <span className="badge navy" aria-hidden="true">{t("Ver")}</span>
        </div>
      </div>
    </article>
  );
}
