import { useState, useEffect } from "react";
import { Container, Button, Card, Badge, Tabs, Tab, Alert } from "react-bootstrap";
import { collection, query, where, onSnapshot, doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";
import { formatarPreco } from "../utils/formatar";
import { obterTemaSalvo, aplicarTema } from "../utils/tema";

export default function Entregador() {
  const { usuario, dados, sair } = useAuth();
  const [pedidos, setPedidos] = useState([]);
  const [abaAtiva, setAbaAtiva] = useState("novas");
  const [tema, setTema] = useState(() => obterTemaSalvo());
  const ehDono = dados?.perfil === "dono";

  // Garante que o tema salvo seja aplicado ao entrar aqui.
  // Antes, só o Dashboard aplicava o tema. O Entregador nunca chamava aplicarTema
  // e ainda tinha cor clara fixa #f4f4f4, então sempre abria claro mesmo com escuro selecionado.
  useEffect(() => { aplicarTema(tema); }, [tema]);

  useEffect(() => {
    if (!dados?.restauranteId) return;
    const q = query(
      collection(db, "pedidos"),
      where("restauranteId", "==", dados.restauranteId),
      where("tipo", "==", "entrega"),
      where("status", "in", ["pronto", "saiu_entrega"])
    );
    return onSnapshot(q, (snap) => {
      const lista = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      lista.sort((a, b) => (a.criadoEm?.toMillis() || 0) - (b.criadoEm?.toMillis() || 0));
      setPedidos(lista);
    });
  }, [dados]);

  async function aceitarEntrega(pedido) {
    try {
      await updateDoc(doc(db, "pedidos", pedido.id), {
        status: "saiu_entrega",
        entregadorId: usuario.uid,
        entregadorNome: dados.nome,
        statusAtualizadoEm: serverTimestamp(),
      });
      setAbaAtiva("minhas");
    } catch { alert("Erro ao aceitar a entrega."); }
  }
  async function finalizarEntrega(pedidoId) {
    if (!window.confirm("Confirmar que o pedido foi entregue ao cliente?")) return;
    try { await updateDoc(doc(db, "pedidos", pedidoId), { status: "finalizado", statusAtualizadoEm: serverTimestamp() }); }
    catch { alert("Erro ao finalizar a entrega."); }
  }
  function abrirMapa(endereco) {
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(endereco)}`, "_blank");
  }

  const disponiveis = pedidos.filter((p) => {
    if (p.status !== "pronto") return false;
    if (ehDono) return true;
    return !p.entregadorId || p.entregadorId === usuario.uid;
  });
  const minhas = pedidos.filter((p) => {
    if (p.status !== "saiu_entrega") return false;
    if (ehDono) return true;
    return p.entregadorId === usuario.uid;
  });

  // CORREÇÃO TEMA: sem nenhuma cor clara fixa. Tudo usa var(--cs-*) que muda com data-cs-tema.
  // Antes: style={{ backgroundColor: "#f4f4f4" }}, class bg-white, text-dark, bg-light — forçava claro.
  return (
    <div className="cs-entregador" style={{ backgroundColor: "var(--cs-canvas)", color: "var(--cs-texto)", minHeight: "100vh", paddingBottom: "2rem" }}>
      <div className="cs-topo">
        <Container className="d-flex justify-content-between align-items-center py-3 gap-2 flex-wrap">
          <div>
            <h5 className="mb-0 fw-bold text-reset">Área do Entregador</h5>
            <small className="opacity-75">{dados?.nome}{ehDono ? " · Dono (visualizando entregas)" : ""}</small>
          </div>
          <div className="d-flex gap-2">
            <Button variant="outline-light" size="sm" onClick={() => setTema((t) => (t === "dark" ? "light" : "dark"))}>
              {tema === "dark" ? "☀️ Claro" : "🌙 Escuro"}
            </Button>
            <Button variant="outline-light" size="sm" onClick={sair}>Sair</Button>
          </div>
        </Container>
      </div>

      <Container className="mt-3">
        {ehDono && (
          <Alert variant="info" className="small">
            Você está vendo como <strong>dono</strong> — aqui aparecem <strong>todas</strong> as entregas do restaurante.
          </Alert>
        )}

        <Tabs activeKey={abaAtiva} onSelect={(k) => setAbaAtiva(k)} className="mb-3 cs-abas-entregador p-2 rounded">
          <Tab eventKey="novas" title={`Disponíveis (${disponiveis.length})`}>
            {disponiveis.length === 0 ? (
              <p className="text-center text-muted mt-5">Nenhuma entrega aguardando no momento.</p>
            ) : disponiveis.map((p) => (
              <Card key={p.id} className="mb-3 cs-card-entregador">
                <Card.Body>
                  <div className="d-flex justify-content-between mb-2">
                    <strong>Pedido #{p.id.slice(-4).toUpperCase()}</strong>
                    <Badge bg="warning" text="dark">Aguardar Retirada</Badge>
                  </div>
                  <p className="mb-1 small"><strong>Cliente:</strong> {p.clienteNome || "—"}</p>
                  <p className="mb-2 small"><strong>Endereço:</strong> {p.endereco || "—"}</p>
                  {p.entregadorNome && <p className="mb-2 small"><strong>Entregador atribuído:</strong> {p.entregadorNome}</p>}
                  <p className="mb-3 small fw-bold">Total: {formatarPreco(p.total)}</p>
                  {!ehDono && <Button variant="primary" className="w-100 fw-bold" onClick={() => aceitarEntrega(p)}>Aceitar e Iniciar Entrega</Button>}
                  {ehDono && <p className="small text-muted mb-0">Aguardando o entregador aceitar / sair para entrega.</p>}
                </Card.Body>
              </Card>
            ))}
          </Tab>

          <Tab eventKey="minhas" title={ehDono ? `Em rota — todas (${minhas.length})` : `Minhas Rotas (${minhas.length})`}>
            {minhas.length === 0 ? (
              <p className="text-center text-muted mt-5">{ehDono ? "Nenhuma entrega em rota no momento." : "Não tens entregas em andamento."}</p>
            ) : minhas.map((p) => (
              <Card key={p.id} className="mb-3 cs-card-entregador cs-card-em-rota">
                <Card.Body>
                  <div className="d-flex justify-content-between mb-2">
                    <strong>Pedido #{p.id.slice(-4).toUpperCase()}</strong>
                    <Badge bg="primary">Em Rota</Badge>
                  </div>
                  <p className="mb-1 small"><strong>Cliente:</strong> {p.clienteNome || "—"}</p>
                  <p className="mb-1 small"><strong>Telefone:</strong> {p.clienteTelefone || "Não informado"}</p>
                  <p className="mb-2 small"><strong>Endereço:</strong> {p.endereco || "—"}</p>
                  {p.entregadorNome && <p className="mb-2 small"><strong>Entregador:</strong> {p.entregadorNome}</p>}
                  {p.observacoes && <div className="cs-obs"><strong>Obs:</strong> {p.observacoes}</div>}
                  <div className="d-flex gap-2 mt-3">
                    <Button variant="outline-secondary" className="w-50 fw-bold" onClick={() => abrirMapa(p.endereco)}>📍 Mapa</Button>
                    <Button variant="success" className="w-50 fw-bold" onClick={() => finalizarEntrega(p.id)}>✓ Entregue</Button>
                  </div>
                </Card.Body>
              </Card>
            ))}
          </Tab>
        </Tabs>
      </Container>
    </div>
  );
}
