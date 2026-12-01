"use client";

import { useState } from "react";
import { pedidoAdmin, useAvisoSaida, useEnEditado } from "@/lib/adminCliente";
import { slugify, slugAuto } from "@/lib/slug";
import VersaoInglesa from "@/components/admin/VersaoInglesa";
import Link from "next/link";
import ImageUploader from "@/components/admin/ImageUploader";
import VideoUploader from "@/components/admin/VideoUploader";
import { referenciaDe } from "@/lib/empreendimentos";
import PrecoDual from "@/components/PrecoDual";
import { normalizaIntervalo, formataIntervalo } from "@/lib/intervalo";
import { normalizaArea, formataArea } from "@/lib/area";
import { formataEntrega } from "@/lib/entrega";
import TipologiasEditor from "@/components/admin/TipologiasEditor";
import { normalizaTipologias } from "@/lib/tipologias";

const linhasParaArray = (s) =>
  (s || "")
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);

const arrayParaLinhas = (a) => (Array.isArray(a) ? a.join("\n") : "");


// Links: "etiqueta | url"
const linksParaTexto = (a) =>
  Array.isArray(a) ? a.map((x) => `${x.label} | ${x.url}`).join("\n") : "";
const textoParaLinks = (s) =>
  (s || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [label, url] = l.split("|").map((x) => x.trim());
      return { label: label || url || "", url: url || "" };
    })
    .filter((x) => x.url);

// O slug de um novo empreendimento segue o nome (e a cidade, se o nome não a tiver).
const slugDe = (nome, cidade) => slugAuto(slugify(nome).includes(slugify(cidade)) ? nome : `${nome} ${cidade}`);

// `copia`: dados de outro empreendimento para "Duplicar" (cria um novo).
export default function EmpreendimentoForm({ initial: emEdicao = null, copia = null, regioesExistentes = [] }) {
  const editing = !!emEdicao;
  const initial = emEdicao || copia;
  const [estado, setEstado] = useState({ a: "idle", msg: "" });
  const { enEditado, temEnEditado, enMostrado, mudarEn } = useEnEditado(emEdicao?.en);

  const [f, setF] = useState({
    slug: initial?.slug || (copia ? slugDe(copia.nome, copia.cidade || "") : ""),
    referencia: initial?.referencia || "",
    nome: initial?.nome || "",
    pais: initial?.pais || "portugal",
    cidade: initial?.cidade || "",
    zona: initial?.zona || "",
    tipo: initial?.tipo || "Apartamento",
    finalidade: initial?.finalidade || "Investimento",
    preco: initial?.preco ?? "",
    precoMax: initial?.precoMax ?? "",
    moeda: initial?.moeda || "EUR",
    // Texto: número ou intervalo ("1-3"); os registos antigos têm números.
    quartos: String(initial?.quartos ?? 1),
    casasBanho: String(initial?.casasBanho ?? 1),
    // Área: número com decimais ou intervalo ("53,43", "28-79"), mostrado com vírgula.
    area: formataArea(initial?.area).replace("–", "-"),
    // Entrega prevista: "AAAA-MM" → ano e mês em separado.
    entregaAno: String(initial?.entrega || "").split("-")[0] || "",
    entregaMes: String(initial?.entrega || "").split("-")[1] || "",
    estado: initial?.estado || "Em construção",
    destaque: initial?.destaque ?? false,
    publicado: initial?.publicado !== false,
    construtora: initial?.construtora || "",
    morada: initial?.morada || "",
    resumo: initial?.resumo || "",
    descricao: initial?.descricao || "",
    caracteristicas: arrayParaLinhas(initial?.caracteristicas),
    tipologias: normalizaTipologias(initial?.tipologias),
    proximidades: arrayParaLinhas(initial?.proximidades),
    imagens: initial?.imagens || [],
    video: initial?.video || "",
    siteUrl: initial?.siteUrl || "",
    links: linksParaTexto(initial?.links),
    precoTipo: initial?.precoTipo || "exato",
  });

  // Aviso ao sair com alterações por gravar.
  const [inicialJson] = useState(() => JSON.stringify(f));
  const libertar = useAvisoSaida(JSON.stringify(f) !== inicialJson || temEnEditado);

  // Até se escrever no campo do slug, ele acompanha o nome e a cidade.
  const [slugManual, setSlugManual] = useState(editing);
  const set = (campo) => (e) => {
    const v = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    if (campo === "slug") setSlugManual(true);
    setF((p) => {
      const n = { ...p, [campo]: v };
      if (!slugManual && (campo === "nome" || campo === "cidade")) n.slug = slugDe(n.nome, n.cidade);
      return n;
    });
  };

  async function onSubmit(e) {
    e.preventDefault();
    setEstado({ a: "loading", msg: "" });

    const doc = {
      slug: f.slug.trim(),
      nome: f.nome.trim(),
      pais: f.pais,
      cidade: f.cidade.trim(),
      zona: f.zona.trim(),
      tipo: f.tipo.trim(),
      finalidade: f.finalidade,
      preco: Number(f.preco) || 0,
      moeda: f.moeda,
      precoTipo: f.precoTipo,
      // Normalizados (e validados) no servidor — lib/intervalo.js.
      quartos: f.quartos.trim(),
      casasBanho: f.casasBanho.trim(),
      area: f.area.trim(),
      entrega: f.entregaAno ? `${f.entregaAno}${f.entregaMes ? `-${f.entregaMes}` : ""}` : "",
      estado: f.estado,
      destaque: !!f.destaque,
      publicado: !!f.publicado,
      resumo: f.resumo.trim(),
      descricao: f.descricao.trim(),
      caracteristicas: linhasParaArray(f.caracteristicas),
      imagens: f.imagens,
      // Campos opcionais — enviados SEMPRE (mesmo vazios) para que apagar
      // a informação a limpe mesmo (o $set não mexe no que não recebe).
      precoMax:
        f.precoTipo === "intervalo" ? Number(f.precoMax) || 0 : 0,
      referencia: f.referencia.trim(),
      construtora: f.construtora.trim(),
      morada: f.morada.trim(),
      video: f.video.trim(),
      siteUrl: f.siteUrl.trim(),
      links: textoParaLinks(f.links),
      tipologias: normalizaTipologias(f.tipologias),
      proximidades: linhasParaArray(f.proximidades),
    };

    const url = editing
      ? `/api/admin/empreendimentos/${encodeURIComponent(initial.slug)}`
      : "/api/admin/empreendimentos";
    // Só as correções inglesas feitas nesta edição (o servidor junta-as).
    const r = await pedidoAdmin(url, {
      method: editing ? "PUT" : "POST",
      body: temEnEditado ? { ...doc, enEditado } : doc,
    });
    if (r.ok) {
      libertar();
      window.location.href = "/admin/empreendimentos";
    } else {
      setEstado({ a: "erro", msg: r.erro });
    }
  }

  const slugFinal = slugify(f.slug);

  const cidadeTrim = f.cidade.trim();
  const zonaTrim = f.zona.trim();
  const temRegiao = regioesExistentes.some(
    (r) => (r.cidades || []).includes(cidadeTrim) || (r.zonas || []).includes(zonaTrim)
  );
  const faltaRegiao = (cidadeTrim || zonaTrim) && !temRegiao;
  const linkCriarZona =
    `/admin/regioes/novo?nome=${encodeURIComponent(zonaTrim || cidadeTrim)}` +
    `&cidade=${encodeURIComponent(cidadeTrim)}&zona=${encodeURIComponent(zonaTrim)}`;

  return (
    <div className="form-layout">
      <form className="admin-form" onSubmit={onSubmit}>
      <div className="admin-form-grid">
        <label>
          Endereço (URL) {editing ? <small>— não editável</small> : !slugManual && <small>— segue o nome</small>}
          <input value={f.slug} onChange={set("slug")} required readOnly={editing} placeholder="ex: vibe-meireles-fortaleza" />
          {!editing && f.slug && slugFinal !== f.slug && <small>Vai ficar: {slugFinal || "—"}</small>}
        </label>
        <label>
          Nome
          <input value={f.nome} onChange={set("nome")} required />
        </label>
        <label>
          Referência {!f.referencia && <small>— auto: {referenciaDe({ slug: f.slug })}</small>}
          <input
            value={f.referencia}
            onChange={set("referencia")}
            placeholder={referenciaDe({ slug: f.slug })}
          />
        </label>
        <label>
          País
          <select value={f.pais} onChange={set("pais")}>
            <option value="portugal">Portugal</option>
            <option value="brasil">Brasil</option>
          </select>
        </label>
        <label>
          Cidade
          <input value={f.cidade} onChange={set("cidade")} required />
        </label>
        <label>
          Zona
          <input value={f.zona} onChange={set("zona")} required />
        </label>
        <label>
          Tipologia
          <input value={f.tipo} onChange={set("tipo")} placeholder="ex.: T2, Studio, Moradia V4…" />
        </label>
        <label>
          Finalidade
          <select value={f.finalidade} onChange={set("finalidade")}>
            <option>Investimento</option>
            <option>Habitação</option>
            <option>Férias</option>
          </select>
        </label>
        <label>
          Estado
          <select value={f.estado} onChange={set("estado")}>
            <option>Em planta</option>
            <option>Pré-lançamento</option>
            <option>Lançamento</option>
            <option>Em construção</option>
            <option>Pronto</option>
          </select>
        </label>
        <label>
          Preço
          <input type="number" value={f.preco} onChange={set("preco")} required />
        </label>
        <label>
          Moeda
          <select value={f.moeda} onChange={set("moeda")}>
            <option value="EUR">EUR (€)</option>
            <option value="BRL">BRL (R$)</option>
          </select>
        </label>
        <label>
          Apresentação do preço
          <select value={f.precoTipo} onChange={set("precoTipo")}>
            <option value="exato">Valor exato</option>
            <option value="desde">Desde (a partir de)</option>
            <option value="intervalo">Intervalo (de X a Y)</option>
            <option value="consulta">Sob consulta</option>
          </select>
        </label>
        {f.precoTipo === "intervalo" && (
          <label>
            Preço máximo (do intervalo)
            <input
              type="number"
              value={f.precoMax}
              onChange={set("precoMax")}
              placeholder="ex.: 480000"
            />
          </label>
        )}
        <label>
          Quartos
          <input value={f.quartos} onChange={set("quartos")} inputMode="numeric" placeholder="ex.: 2 ou 1-3" />
          <AjudaIntervalo v={f.quartos} />
        </label>
        <label>
          Casas de banho
          <input value={f.casasBanho} onChange={set("casasBanho")} inputMode="numeric" placeholder="ex.: 2 ou 1-3" />
          <AjudaIntervalo v={f.casasBanho} />
        </label>
        <label>
          Área (m²)
          <input value={f.area} onChange={set("area")} inputMode="decimal" placeholder="ex.: 53,43 ou 28-79" />
          <AjudaArea v={f.area} />
        </label>
        <label>
          Entrega prevista (opcional)
          <span style={{ display: "flex", gap: 6 }}>
            <select value={f.entregaMes} onChange={set("entregaMes")} aria-label="Mês de entrega" style={{ flex: 1 }}>
              <option value="">Mês —</option>
              {MESES.map((m, i) => (
                <option key={m} value={String(i + 1).padStart(2, "0")}>{m}</option>
              ))}
            </select>
            <input
              type="number"
              min="2000"
              max="2100"
              value={f.entregaAno}
              onChange={set("entregaAno")}
              placeholder="Ano"
              aria-label="Ano de entrega"
              style={{ flex: 1 }}
            />
          </span>
          <small>Não aparece se o estado for «Pronto».</small>
        </label>
        <label>
          Construtora (opcional)
          <input value={f.construtora} onChange={set("construtora")} placeholder="Nome da construtora (opcional)" />
        </label>
        <label className="full">
          Morada (opcional)
          <input value={f.morada} onChange={set("morada")} />
        </label>
        <label className="check-inline">
          <input type="checkbox" checked={f.destaque} onChange={set("destaque")} />
          Em destaque (aparece na Home)
        </label>
        <label className="check-inline">
          <input type="checkbox" checked={f.publicado} onChange={set("publicado")} />
          Visível no site (se desmarcado, fica oculto)
        </label>
      </div>

      <label className="full">
        Resumo (frase do card)
        <textarea rows={2} value={f.resumo} onChange={set("resumo")} />
      </label>
      <label className="full">
        Descrição
        <textarea rows={5} value={f.descricao} onChange={set("descricao")} />
      </label>
      <div className="full" style={{ marginBottom: 18 }}>
        <div className="admin-label">Tipologias e preços</div>
        <TipologiasEditor
          value={f.tipologias}
          moeda={f.moeda}
          onChange={(v) => setF((x) => ({ ...x, tipologias: v }))}
        />
      </div>
      <div className="admin-form-grid">
        <label>
          Características (uma por linha)
          <textarea rows={6} value={f.caracteristicas} onChange={set("caracteristicas")} />
        </label>
        <label>
          Proximidades (uma por linha, opcional)
          <textarea rows={6} value={f.proximidades} onChange={set("proximidades")} />
        </label>
        <div className="uploader-field">
          <span className="uf-label">Imagens (a 1.ª é a principal)</span>
          <ImageUploader
            value={f.imagens}
            onChange={(urls) => setF((p) => ({ ...p, imagens: urls }))}
          />
        </div>
        <div className="uploader-field">
          <span className="uf-label">Vídeo — link (YouTube/Vimeo) ou carregar ficheiro</span>
          <input value={f.video} onChange={set("video")} placeholder="https://youtu.be/... ou carrega abaixo" />
          <VideoUploader onUploaded={(url) => setF((p) => ({ ...p, video: url }))} />
        </div>
        <label className="full">
          Site oficial do empreendimento — opcional
          <input value={f.siteUrl} onChange={set("siteUrl")} placeholder="https://vibemeireles.com.br" />
        </label>
        <label className="full">
          Outros links (redes sociais, hotéis…) — <code>etiqueta | url</code> (um por linha)
          <textarea rows={3} value={f.links} onChange={set("links")} placeholder={"Instagram | https://instagram.com/...\nHotel parceiro | https://..."} />
        </label>
      </div>

      {faltaRegiao && (
        <div className="falta-regiao">
          A zona/cidade <strong>{zonaTrim || cidadeTrim}</strong> ainda não tem
          página de região.
          <Link href={linkCriarZona} target="_blank" className="btn-criar-zona">
            + Criar nova zona/região
          </Link>
        </div>
      )}

      {estado.a === "erro" && <div className="form-msg erro">{estado.msg}</div>}

      {editing && <VersaoInglesa colecao="empreendimentos" doc={initial} en={enMostrado} onChange={mudarEn} />}
      <div className="admin-form-actions">
        <button type="submit" className="btn btn-primary" disabled={estado.a === "loading"}>
          {estado.a === "loading" ? "A guardar..." : editing ? "Guardar alterações" : "Criar empreendimento"}
        </button>
      </div>
      </form>

      <aside className="form-preview">
        <div className="fp-label">Pré-visualização</div>
        <div className="prop-card fp-card">
          <div className="prop-media">
            {f.imagens[0] ? (
              <img src={f.imagens[0]} alt="" />
            ) : (
              <div className="fp-noimg">Sem imagem</div>
            )}
            <div className="prop-badges">
              {f.tipo && <span className="badge gold">{f.tipo}</span>}
              <span className="badge">{f.estado}</span>
            </div>
          </div>
          <div className="prop-body">
            <div className="prop-loc">
              {f.cidade || "Cidade"}
              {f.zona ? ` · ${f.zona}` : ""}
            </div>
            <h3>{f.nome || "Nome do empreendimento"}</h3>
            <p className="prop-resumo">{f.resumo || "Resumo do empreendimento..."}</p>
            <div className="prop-specs">
              {formataIntervalo(f.quartos) && <span>{formataIntervalo(f.quartos)} q</span>}
              {formataIntervalo(f.casasBanho) && <span>{formataIntervalo(f.casasBanho)} wc</span>}
              {formataArea(f.area) && <span>{formataArea(f.area)} m²</span>}
              {f.estado !== "Pronto" && f.entregaAno && (
                <span>Entrega {formataEntrega(`${f.entregaAno}${f.entregaMes ? `-${f.entregaMes}` : ""}`)}</span>
              )}
            </div>
            <div className="prop-foot">
              <div className="prop-price">
                <PrecoDual
                  preco={Number(f.preco) || 0}
                  moeda={f.moeda}
                  tipo={f.precoTipo}
                  max={Number(f.precoMax) || 0}
                />
                <small>{f.finalidade}</small>
              </div>
            </div>
          </div>
        </div>
        {f.imagens.length > 1 && (
          <div className="fp-gallery">
            {f.imagens.slice(0, 6).map((u, i) => (
              <div key={i} className="fp-mini" style={{ backgroundImage: `url(${u})` }} />
            ))}
          </div>
        )}
        {editing ? (
          <Link href={`/empreendimentos/${encodeURIComponent(initial.slug)}`} target="_blank" className="btn-ver-site">
            Ver página completa no site ↗
          </Link>
        ) : (
          <p className="email-note" style={{ marginTop: 12 }}>
            Guarda primeiro para abrires a página completa no site.
          </p>
        )}
      </aside>
    </div>
  );
}

// Dica por baixo de quartos/casas de banho: o formato e como vai ficar.
function AjudaIntervalo({ v }) {
  const r = normalizaIntervalo(v);
  if (r.erro) return <small style={{ color: "#b4564b" }}>Formato inválido — ex.: 2 ou 1-3</small>;
  const fica = formataIntervalo(r.valor);
  if (fica && r.valor !== v.trim()) return <small>Ex.: 2 ou 1-3 · vai ficar: {fica}</small>;
  return <small>Ex.: 2 ou 1-3</small>;
}

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

// Dica por baixo da área: o formato e como vai ficar.
function AjudaArea({ v }) {
  const r = normalizaArea(v);
  if (r.erro) return <small style={{ color: "#b4564b" }}>Formato inválido — ex.: 53,43 ou 28-79</small>;
  const fica = formataArea(r.valor);
  return <small>Ex.: 53,43 ou 28-79{fica ? ` · vai ficar: ${fica} m²` : ""}</small>;
}
