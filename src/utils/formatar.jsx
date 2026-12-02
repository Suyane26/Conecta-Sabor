export function formatarPreco(valor) {
  const n = Number(valor);
  const seguro = Number.isFinite(n) ? n : 0;
  return seguro.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
