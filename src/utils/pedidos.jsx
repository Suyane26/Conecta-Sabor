export const TEMPO_META_MIN = 25;
export const STATUS_ATIVOS = ["recebido","em_preparo","pronto","saiu_entrega"];
export const ROTULOS_STATUS = { recebido:"Recebido", em_preparo:"Em preparo", pronto:"Pronto", saiu_entrega:"Saiu para entrega", finalizado:"Finalizado", cancelado:"Cancelado" };
export function milis(t){ if(!t) return null; if(typeof t.toMillis==="function") return t.toMillis(); const n=new Date(t).getTime(); return Number.isNaN(n)?null:n; }
export function minutosDecorridos(p, agora){ const i=milis(p.criadoEm); if(!i) return 0; return Math.max(0, Math.floor((agora-i)/60000)); }
export function precoEfetivo(item){ return item.oferta==="promocao" && item.precoPromocional!=null ? item.precoPromocional : item.preco; }
export function tituloPedido(p){ if(p.tipo==="mesa") return `Mesa ${p.mesaNumero}`; if(p.tipo==="entrega") return `Entrega · ${p.clienteNome}`; return `Retirada · ${p.clienteNome}`; }
export function proximoStatus(p){ switch(p.status){ case "recebido": return "em_preparo"; case "em_preparo": return "pronto"; case "pronto": return p.tipo==="entrega" ? "saiu_entrega" : "finalizado"; case "saiu_entrega": return "finalizado"; default: return null; } }
export function rotuloAcao(p){ switch(p.status){ case "recebido": return "Iniciar preparo"; case "em_preparo": return "Marcar como pronto"; case "pronto": if(p.tipo==="entrega") return "Saiu para entrega"; return p.tipo==="mesa" ? "Servido na mesa" : "Retirado pelo cliente"; case "saiu_entrega": return "Entregue"; default: return ""; } }
export function podeAvancar(perfil, p){ if(!proximoStatus(p)) return false; if(perfil==="dono") return true; if(perfil==="cozinha") return p.status==="recebido"||p.status==="em_preparo"; if(perfil==="funcionario") return p.status==="pronto"||p.status==="saiu_entrega"; return false; }
export function podeGerenciar(perfil){ return perfil==="dono"||perfil==="funcionario"; }
