import estilos from "./CabecalhoPagina.module.css";

// Nó 2:5: título + subtítulo à esquerda; ações (busca, botões) à direita.
export default function CabecalhoPagina({ titulo, subtitulo, children }) {
  return (
    <header className={estilos.cabecalho}>
      <div className={estilos.textos}>
        <h1 className={estilos.titulo}>{titulo}</h1>
        {subtitulo && <p className={estilos.subtitulo}>{subtitulo}</p>}
      </div>
      {children && <div className={estilos.acoes}>{children}</div>}
    </header>
  );
}
