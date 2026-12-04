import Icone from "./Icone";
import estilos from "./CampoBusca.module.css";

// Nó 2:140
export default function CampoBusca({ valor, onMudar, rotulo = "Buscar", placeholder }) {
  return (
    <label className={estilos.busca}>
      <Icone nome="search" />
      <span className="somente-leitor-de-tela">{rotulo}</span>
      <input
        type="search"
        value={valor}
        placeholder={placeholder}
        onChange={(evento) => onMudar(evento.target.value)}
      />
    </label>
  );
}
