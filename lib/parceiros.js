/**
 * Parceiros (coleção "anuncios") — regras puras, usadas no backoffice, nas
 * rotas e nas páginas. Um parceiro é um cartão (título, texto curto, imagem,
 * link, vantagem); com descrição completa ou galeria ganha página própria em
 * /publicidade/<slug>, com logótipo, serviços e pedido de reserva à Meridie.
 * `pais` põe-no na página desse país (ex.: /brasil) e `regiao` na página da
 * região ou cidade (ex.: /regioes/jericoacoara).
 */
import { limpaImagens, limpaTextos } from "@/lib/catalogo";

export const PAISES_PARCEIRO = { portugal: "Portugal", brasil: "Brasil" };

export const temPagina = (a) => !!(a?.descricao || a?.imagens?.length);
export const hrefParceiro = (slug) => `/publicidade/${slug}`;

const texto = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Valida e normaliza os campos do parceiro (altera `doc`): mensagem de erro ou null. */
export function erroParceiro(doc) {
  if ("descricao" in doc) doc.descricao = texto(doc.descricao, 8000);
  if ("servicos" in doc) doc.servicos = limpaTextos(doc.servicos, 30);
  if ("imagens" in doc) doc.imagens = limpaImagens(doc.imagens);
  if ("logo" in doc) doc.logo = limpaImagens([doc.logo])[0] || "";
  if ("pais" in doc) doc.pais = doc.pais in PAISES_PARCEIRO ? doc.pais : "";
  if ("regiao" in doc) doc.regiao = /^[a-z0-9-]{1,80}$/.test(doc.regiao || "") ? doc.regiao : "";
  return null;
}
