import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
export default function RotaProtegida({ children, perfis }) {
  const { usuario, dados } = useAuth();
  if (!usuario) return <Navigate to="/login" replace />;
  if (!dados) return <div className="text-center py-5">Carregando...</div>;
  if (perfis && !perfis.includes(dados.perfil)) return <Navigate to="/" replace />;
  return children;
}
