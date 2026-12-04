import CartaoLivro from "./CartaoLivro";
import estilos from "./PrateleiraLivros.module.css";

export default function PrateleiraLivros({ livros }) {
  return (
    <div className={estilos.prateleira}>
      {livros.map((livro) => (
        <CartaoLivro key={livro.id_livro} livro={livro} />
      ))}
    </div>
  );
}
