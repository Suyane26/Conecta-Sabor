import { Card, Badge } from "react-bootstrap";
import { formatarPreco } from "../utils/formatar";
import { minutosDecorridos, tituloPedido, TEMPO_META_MIN } from "../utils/pedidos";
export default function CartaoPedido({ pedido, agora, mostrarTotal, ocultarEntregador, acoes }) {
  const minutos = minutosDecorridos(pedido, agora);
  const atrasado = (pedido.status === "recebido" || pedido.status === "em_preparo") && minutos >= TEMPO_META_MIN;
  return (
    <Card className={`mb-3 ${atrasado ? "border-danger" : ""}`}><Card.Body>
      <div className="d-flex justify-content-between align-items-start mb-1"><strong>{tituloPedido(pedido)}</strong><Badge bg={atrasado ? "danger" : "light"} text={atrasado ? "white" : "dark"}>{atrasado ? `Atrasado · ${minutos} min` : `${minutos} min`}</Badge></div>
      <div className="small text-muted mb-2">Pedido #{pedido.id.slice(-5).toUpperCase()}</div>
      <ul className="list-unstyled small mb-2">{(pedido.itens || []).map((item, i) => <li key={i} className="mb-1"><span className="fw-semibold">{item.quantidade}x</span> {item.nome}{item.observacao && <div className="cs-obs">{item.observacao}</div>}</li>)}</ul>
      {pedido.observacoes && <div className="cs-obs mb-2">Obs.: {pedido.observacoes}</div>}
      {pedido.tipo === "entrega" && pedido.endereco && <div className="small mb-1"><strong>Endereço:</strong> {pedido.endereco}</div>}
      {!ocultarEntregador && pedido.tipo === "entrega" && pedido.entregadorNome && <div className="small mb-1"><strong>Entregador:</strong> {pedido.entregadorNome}</div>}
      {mostrarTotal && <div className="d-flex justify-content-between fw-bold border-top pt-2 mt-2"><span>Total</span><span>{formatarPreco(pedido.total)}</span></div>}
      {acoes}
    </Card.Body></Card>
  );
}
