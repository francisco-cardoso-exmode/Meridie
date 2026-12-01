/**
 * Data de entrega (prevista) de um empreendimento: "AAAA-MM" ou só "AAAA".
 * Sem dependências de servidor.
 */
export function normalizaEntrega(v) {
  if (v == null || v === "") return { valor: "" };
  const s = String(v).trim();
  const m = s.match(/^(\d{4})(?:-(\d{1,2}))?$/);
  if (!m) return { erro: "Entrega: escolhe o ano (e o mês, se souberes)." };
  const ano = Number(m[1]);
  const mes = m[2] ? Number(m[2]) : 0;
  if (ano < 1950 || ano > 2100 || mes > 12) return { erro: "Entrega: data inválida." };
  return { valor: mes ? `${ano}-${String(mes).padStart(2, "0")}` : String(ano) };
}

/** "jun. 2030" / "Jun 2030" / "2030"; "" sem valor. */
export function formataEntrega(v, lang = "pt") {
  const r = normalizaEntrega(v);
  if (!r.valor) return "";
  const [ano, mes] = r.valor.split("-").map(Number);
  if (!mes) return String(ano);
  const nome = new Date(Date.UTC(ano, mes - 1, 1)).toLocaleString(lang === "en" ? "en-GB" : "pt-PT", {
    month: "short",
    timeZone: "UTC",
  });
  return `${nome} ${ano}`;
}
