import Botao from "./Botao";
import estilos from "./Paginacao.module.css";

export default function Paginacao({ pagina, tamanho, total, onMudar }) {
  const paginas = Math.max(1, Math.ceil(total / tamanho));
  if (paginas === 1) return null;
  return (
    <nav className={estilos.paginacao} aria-label="Paginação">
      <Botao variante="secundario" compacto disabled={pagina <= 1} onClick={() => onMudar(pagina - 1)}>
        ← Anterior
      </Botao>
      <span className={estilos.posicao}>
        Página {pagina} de {paginas}
      </span>
      <Botao variante="secundario" compacto disabled={pagina >= paginas} onClick={() => onMudar(pagina + 1)}>
        Próxima →
      </Botao>
    </nav>
  );
}
