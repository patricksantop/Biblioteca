import estilos from "./BarraProgresso.module.css";

// Nó 2:58. fracao entre 0 e 1.
export default function BarraProgresso({ fracao, rotulo, perigo = false }) {
  const percentual = Math.round(Math.min(Math.max(fracao, 0), 1) * 100);
  return (
    <div
      className={estilos.trilha}
      role="progressbar"
      aria-valuenow={percentual}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={rotulo}
    >
      <div
        className={`${estilos.preenchimento} ${perigo ? estilos.perigo : ""}`}
        style={{ width: `${percentual}%` }}
      />
    </div>
  );
}
