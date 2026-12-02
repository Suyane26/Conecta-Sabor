import { Link } from "react-router-dom";
import { Container, Card, Button } from "react-bootstrap";
export default function Cadastro() {
  return <Container className="d-flex align-items-center justify-content-center min-vh-100"><Card style={{ width: "100%", maxWidth: "420px" }} className="shadow-sm"><Card.Body className="p-4 text-center"><h3>Conecta Sabor</h3><p className="text-muted">Como você quer se cadastrar?</p><Button as={Link} to="/cadastro/restaurante" className="w-100 mb-2">Sou dono — cadastrar meu restaurante</Button><Button as={Link} to="/cadastro/cliente" variant="outline-primary" className="w-100 mb-2">Sou cliente</Button><p className="small text-muted mt-3">Equipe (salão, cozinha, entregador): use o link de convite enviado pelo dono.</p><div className="mt-3"><Link to="/login">Já tem conta? Entrar</Link></div></Card.Body></Card></Container>;
}
