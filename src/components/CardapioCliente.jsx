import { useEffect, useMemo, useState } from "react";
import { Row, Col, Card, Button, Spinner, Badge, Nav } from "react-bootstrap";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../firebase";
import { formatarPreco } from "../utils/formatar";
import { precoEfetivo } from "../utils/pedidos";

function rotuloOferta(oferta) {
  if (oferta === "promocao") return "Promoção";
  if (oferta === "combo_dia") return "Combo do dia";
  if (oferta === "combo_semana") return "Combo da semana";
  return "";
}
function ehOferta(item) {
  return item.oferta && item.oferta !== "nenhuma";
}

export default function CardapioCliente({ restauranteId, onAdicionar }) {
  const [itens, setItens] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [aba, setAba] = useState("todas");

  useEffect(() => {
    if (!restauranteId) return;
    const q = query(
      collection(db, "cardapio"),
      where("restauranteId", "==", restauranteId),
      where("disponivel", "==", true)
    );
    return onSnapshot(
      q,
      (snap) => {
        const lista = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        lista.sort(
          (a, b) =>
            (a.categoria || "").localeCompare(b.categoria || "", "pt-BR") ||
            (a.nome || "").localeCompare(b.nome || "", "pt-BR")
        );
        setItens(lista);
        setCarregando(false);
      },
      (e) => { console.error(e); setCarregando(false); }
    );
  }, [restauranteId]);

  const categorias = useMemo(() => {
    const set = new Set(itens.map((i) => i.categoria || "Geral"));
    return [...set].sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [itens]);

  const ofertas = useMemo(() => itens.filter(ehOferta), [itens]);

  // CORREÇÃO RF08 / Figura 6: antes as categorias eram <h5> empilhados, sem abas.
  // Agora: aba "Todas" + uma aba por categoria + aba "Ofertas e combos".
  const visiveis = useMemo(() => {
    if (aba === "todas") return itens;
    if (aba === "ofertas") return ofertas;
    return itens.filter((i) => (i.categoria || "Geral") === aba);
  }, [aba, itens, ofertas]);

  if (carregando) return <div className="text-center py-5"><Spinner animation="border" /></div>;
  if (itens.length === 0) return <p className="text-muted text-center py-5">Nenhum item disponível no momento.</p>;

  return (
    <div>
      {/* Abas — igual ao relatório: abas por categoria + Ofertas e combos */}
      <Nav variant="pills" className="cs-abas flex-nowrap overflow-auto pb-2 mb-4" activeKey={aba} onSelect={(k) => setAba(k || "todas")}>
        <Nav.Item><Nav.Link eventKey="todas">Todas</Nav.Link></Nav.Item>
        {categorias.map((cat) => (
          <Nav.Item key={cat}><Nav.Link eventKey={cat}>{cat}</Nav.Link></Nav.Item>
        ))}
        <Nav.Item><Nav.Link eventKey="ofertas">🔥 Ofertas e combos ({ofertas.length})</Nav.Link></Nav.Item>
      </Nav>

      {visiveis.length === 0 && (
        <p className="text-muted text-center py-4">Nenhum item nesta categoria no momento.</p>
      )}

      {/* CORREÇÃO RNF01: 2 colunas no computador, 1 no celular. Antes misturava 1 e 2 colunas sem padrão. */}
      <Row className="g-3">
        {visiveis.map((item) => {
          const emPromo = item.oferta === "promocao" && item.precoPromocional != null;
          const rotulo = rotuloOferta(item.oferta);
          return (
            <Col xs={12} md={6} key={item.id}>
              <Card className="h-100 cs-card-item">
                {/* CORREÇÃO RF09: foto do item. Antes o card não mostrava imagemUrl mesmo quando existia. */}
                {item.imagemUrl ? (
                  <Card.Img variant="top" src={item.imagemUrl} alt={item.nome} className="cs-foto-item" />
                ) : (
                  <div className="cs-foto-placeholder"><span>🍽️</span></div>
                )}
                <Card.Body className="d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <div>
                      <strong>{item.nome}</strong>
                      <div className="small text-muted">{item.categoria || "Geral"}</div>
                    </div>
                    {rotulo && <Badge bg={item.oferta === "promocao" ? "danger" : "warning"} text={item.oferta === "promocao" ? "white" : "dark"} className="text-nowrap">{rotulo}</Badge>}
                  </div>

                  {item.descricao && <div className="small text-muted mt-2">{item.descricao}</div>}

                  <div className="mt-auto pt-3 d-flex justify-content-between align-items-center gap-2">
                    <div>
                      {/* CORREÇÃO RF10: preço promocional com preço antigo riscado. Antes mostrava só um preço. */}
                      {emPromo ? (
                        <>
                          <s className="text-muted me-2">{formatarPreco(item.preco)}</s>
                          <strong className="text-success">{formatarPreco(item.precoPromocional)}</strong>
                        </>
                      ) : (
                        <strong>{formatarPreco(precoEfetivo(item))}</strong>
                      )}
                    </div>
                    <Button size="sm" onClick={() => onAdicionar(item)}>Adicionar</Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          );
        })}
      </Row>
    </div>
  );
}
