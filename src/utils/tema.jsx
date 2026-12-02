const CHAVE = "cs-tema";
export function obterTemaSalvo() { try { return localStorage.getItem(CHAVE) || "dark"; } catch { return "dark"; } }
export function aplicarTema(tema) { try { document.documentElement.setAttribute("data-cs-tema", tema); localStorage.setItem(CHAVE, tema); } catch {} }
