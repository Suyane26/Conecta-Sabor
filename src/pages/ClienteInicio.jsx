import { Link } from "react-router-dom";
import { Container, Button } from "react-bootstrap";
import { useAuth } from "../contexts/AuthContext";
import { lerRestauranteAtual } from "../utils/RestauranteAtual";
export default function ClienteInicio() {
  const { dados, sair } = useAuth();
  const ultimo = lerRestauranteAtual();
  if (!dados) return <Container className="py-5 text-center">Carregando...</Container>;
  return (
    <Container className="py-5 text-center" style={{ maxWidth: "460px" }}>
      <h4>Olá, {dados.nome}!</h4>
      <p className="text-muted">Para fazer um pedido, abra o link ou o QR Code do restaurante onde você quer pedir.</p>
      {ultimo && <Button as={Link} to={`/r/${ultimo}`} className="w-100 mb-2">Voltar ao último restaurante</Button>}
      <Button variant="outline-danger" className="w-100" onClick={sair}>Sair</Button>
    </Container>
  );
}
