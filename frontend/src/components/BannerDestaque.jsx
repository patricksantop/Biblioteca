import Botao from "./Botao";
import CapaLivro from "./CapaLivro";
import { nomesAutores } from "../util/formatos";
import estilos from "./BannerDestaque.module.css";

// Nó 2:6
export default function BannerDestaque({ sobretitulo, livro }) {
  return (
    <section className={estilos.banner}>
      <div className={estilos.texto}>
        <p className={estilos.sobretitulo}>{sobretitulo}</p>
        <h2 className={estilos.titulo}>{livro.titulo}</h2>
        <p className={estilos.descricao}>
          {nomesAutores(livro.autores)} · {livro.editora.nome}
          {livro.ano_publicacao ? ` · ${livro.ano_publicacao}` : ""}
        </p>
        <Botao variante="claro" para={`/livros/${livro.id_livro}`}>
          Ver livro <span aria-hidden="true">→</span>
        </Botao>
      </div>
      <CapaLivro livro={livro} />
    </section>
  );
}
