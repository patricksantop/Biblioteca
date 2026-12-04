import estilos from "./MensagemEstado.module.css";

/** Estado de lista: carregando, vazia ou com erro. */
export default function MensagemEstado({ children }) {
  return <p className={estilos.mensagem}>{children}</p>;
}
