import estilos from "./FatoLivro.module.css";

// Nó 2:311
export default function FatoLivro({ valor, legenda }) {
  return (
    <div className={estilos.fato}>
      <p className={estilos.valor}>{valor}</p>
      <p className={estilos.legenda}>{legenda}</p>
    </div>
  );
}
