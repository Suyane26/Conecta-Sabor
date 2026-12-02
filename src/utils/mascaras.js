// Cada campo aceita só o que ele é. Letras em telefone/CEP/número são descartadas na digitação
// e bloqueadas na validação — não deixa cadastrar com "abc 123".
export function soNumeros(valor = "") {
  return String(valor ?? "").replace(/\D/g, "");
}
export function formatarTelefone(valor = "") {
  const d = soNumeros(valor).slice(0, 11);
  if (d.length === 0) return "";
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
export function telefoneValido(valor = "") {
  const d = soNumeros(valor);
  return d.length === 10 || d.length === 11;
}
export function formatarCep(valor = "") {
  const d = soNumeros(valor).slice(0, 8);
  if (d.length <= 5) return d;
  return `${d.slice(0, 5)}-${d.slice(5)}`;
}
export function cepValido(valor = "") {
  return soNumeros(valor).length === 8;
}
export function formatarNumeroCasa(valor = "") {
  return soNumeros(valor).slice(0, 6);
}
