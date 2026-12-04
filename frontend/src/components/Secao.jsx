import estilos from "./Secao.module.css";

// Nó 2:174: título de seção (21px) com ação opcional à direita.
export default function Secao({ titulo, acao, children }) {
  return (
    <section className={estilos.secao}>
      <div className={estilos.cabecalho}>
        <h2 className={estilos.titulo}>{titulo}</h2>
        {acao}
      </div>
      {children}
    </section>
  );
}
