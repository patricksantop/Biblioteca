import { Navigate, useLocation } from "react-router-dom";
import { useAutenticacao } from "../contexto/Autenticacao";
import MensagemEstado from "./MensagemEstado";

/** Sem login → tela de entrada; sem o perfil mínimo → aviso. A API também barra (401/403). */
export default function RotaProtegida({ perfilMinimo = "leitor", children }) {
  const { usuario, carregando, temPerfil } = useAutenticacao();
  const local = useLocation();

  if (carregando) return <MensagemEstado>Carregando…</MensagemEstado>;
  if (!usuario) return <Navigate to="/entrar" replace state={{ voltarPara: local.pathname }} />;
  if (!temPerfil(perfilMinimo)) return <MensagemEstado>Você não tem permissão para ver esta página.</MensagemEstado>;
  return children;
}
