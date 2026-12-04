import { Link } from "react-router-dom";
import MensagemEstado from "../components/MensagemEstado";

export default function NaoEncontrada() {
  return (
    <MensagemEstado>
      Página não encontrada. <Link to="/">Voltar para Descobrir</Link>
    </MensagemEstado>
  );
}
