import { useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { prepararAlerta } from "../utils/alerta";
export default function AlertaNotificacao() { const { usuario } = useAuth(); useEffect(() => { if (!usuario) return; const h = () => prepararAlerta(); window.addEventListener("pointerdown", h, { once: true }); return () => window.removeEventListener("pointerdown", h); }, [usuario]); return null; }
