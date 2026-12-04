import { useId } from "react";
import estilos from "./Campo.module.css";

/** Rótulo + controle + mensagem de erro. `como` escolhe input, select ou textarea. */
export default function Campo({ rotulo, erro, ajuda, como: Controle = "input", children, ...props }) {
  const id = useId();
  return (
    <div className={estilos.campo}>
      <label htmlFor={id} className={estilos.rotulo}>
        {rotulo}
      </label>
      <Controle id={id} className={estilos.controle} aria-invalid={Boolean(erro)} {...props}>
        {children}
      </Controle>
      {ajuda && !erro && <p className={estilos.ajuda}>{ajuda}</p>}
      {erro && <p className={estilos.erro}>{erro}</p>}
    </div>
  );
}
