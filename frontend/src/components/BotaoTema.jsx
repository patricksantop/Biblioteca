import { useState } from "react";
import { definirTema, temaAtual } from "../util/tema";
import estilos from "./BotaoTema.module.css";

export default function BotaoTema() {
  const [tema, setTema] = useState(temaAtual);
  const escuro = tema === "escuro";

  const alternar = () => {
    const proximo = escuro ? "claro" : "escuro";
    definirTema(proximo);
    setTema(proximo);
  };

  return (
    <button type="button" className={estilos.botao} role="switch" aria-checked={escuro} onClick={alternar}>
      <span className={estilos.trilho} aria-hidden="true">
        <span className={estilos.bolinha} />
      </span>
      Tema escuro
    </button>
  );
}
