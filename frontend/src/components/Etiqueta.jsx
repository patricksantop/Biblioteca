import estilos from "./Etiqueta.module.css";

/** Selo curto de estado. tom: "sucesso" | "perigo" | "neutro". */
export default function Etiqueta({ tom = "neutro", children }) {
  return <span className={`${estilos.etiqueta} ${estilos[tom]}`}>{children}</span>;
}
