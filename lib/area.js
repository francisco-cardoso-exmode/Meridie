/**
 * Área de um empreendimento (m²): um número com decimais ("53,43") ou um
 * intervalo ("28-79", "58,07 a 82,14"). Na base fica texto canónico com ponto
 * decimal: "53.43" ou "28-79" ("" sem valor). Os documentos antigos têm
 * números — todas as leituras aceitam número | texto | vazio.
 * Sem dependências de servidor (usado também no backoffice e nos cards).
 */

const NUM = "(\\d{1,5}(?:[.,]\\d{1,2})?)";
const RE = new RegExp(`^${NUM}\\s*(?:(?:-|–|—|a|até|ate|to)\\s*${NUM})?$`);

function numeros(v) {
  if (v == null) return [];
  if (typeof v === "number") return Number.isFinite(v) && v > 0 ? [v] : [];
  if (typeof v !== "string") return null;
  const s = v.trim().toLowerCase().replace(/\s*(m²|m2)\s*/g, " ").trim();
  if (!s) return [];
  const m = s.match(RE);
  if (!m) return null;
  const n = (x) => Number(x.replace(",", "."));
  return m[2] === undefined ? [n(m[1])] : [n(m[1]), n(m[2])];
}

/** { valor } com o texto canónico, ou { erro }. */
export function normalizaArea(v) {
  const n = numeros(v);
  if (!n) return { erro: "use um número ou um intervalo (ex.: 53,43 ou 28-79)" };
  if (!n.length || n.every((x) => x === 0)) return { valor: "" };
  const min = Math.min(...n);
  const max = Math.max(...n);
  const t = (x) => String(Math.round(x * 100) / 100);
  return { valor: min === max ? t(min) : `${t(min)}-${t(max)}` };
}

/** { min, max } para ordenar/comparar — null quando vazio ou inválido. */
export function intervaloArea(v) {
  const r = normalizaArea(v);
  if (!r.valor) return null;
  const [min, max = min] = r.valor.split("-").map(Number);
  return { min, max };
}

/** Texto para mostrar, sem "m²": "53,43", "28–79" (en: "53.43"); "" sem valor. */
export function formataArea(v, lang = "pt") {
  const i = intervaloArea(v);
  if (!i) return "";
  const f = (x) => x.toLocaleString(lang === "en" ? "en-GB" : "pt-PT", { maximumFractionDigits: 2, useGrouping: false });
  return i.min === i.max ? f(i.min) : `${f(i.min)}–${f(i.max)}`;
}
