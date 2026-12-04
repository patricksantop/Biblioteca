import estilos from "./Chip.module.css";

export default function Chip({ selecionado = false, onClick, children }) {
  if (!onClick) return <span className={estilos.chip}>{children}</span>;
  return (
    <button
      type="button"
      className={`${estilos.chip} ${estilos.clicavel} ${selecionado ? estilos.selecionado : ""}`}
      aria-pressed={selecionado}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
