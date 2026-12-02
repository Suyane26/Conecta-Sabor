const CHAVE = "cs_restaurante_atual";
export function salvarRestauranteAtual(id) { try { if (id) localStorage.setItem(CHAVE, id); } catch {} }
export function lerRestauranteAtual() { try { return localStorage.getItem(CHAVE); } catch { return null; } }
export function limparRestauranteAtual() { try { localStorage.removeItem(CHAVE); } catch {} }
