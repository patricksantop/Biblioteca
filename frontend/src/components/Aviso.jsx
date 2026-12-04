import estilos from "./Aviso.module.css";

/** Mensagem de retorno de uma ação. tom: "erro" | "sucesso" | "info". */
export default function Aviso({ tom = "info", children }) {
  if (!children) return null;
  return (
    <p className={`${estilos.aviso} ${estilos[tom]}`} role={tom === "erro" ? "alert" : "status"}>
      {children}
    </p>
  );
}
