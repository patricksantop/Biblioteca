import { Link } from "react-router-dom";
import { nomesAutores } from "../util/formatos";
import CapaLivro from "./CapaLivro";
import estilos from "./CartaoLivro.module.css";

// Nó 2:178: capa + título + autor; aqui com a disponibilidade, que vem da API.
export default function CartaoLivro({ livro }) {
  const disponivel = livro.disponiveis > 0;
  return (
    <Link to={`/livros/${livro.id_livro}`} className={estilos.cartao}>
      <CapaLivro livro={livro} />
      <p className={estilos.titulo}>{livro.titulo}</p>
      <p className={estilos.autor}>{nomesAutores(livro.autores)}</p>
      <p className={disponivel ? estilos.disponivel : estilos.indisponivel}>
        {disponivel ? `${livro.disponiveis} de ${livro.qtd_exemplares} disponíveis` : "Indisponível"}
      </p>
    </Link>
  );
}
