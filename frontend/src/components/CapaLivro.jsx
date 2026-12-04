import { corDaCapa } from "./coresCapa";
import estilos from "./CapaLivro.module.css";

const ESCALAS = { p: 0.33, m: 1, g: 1.43 };
const ARTIGOS = new Set(["o", "a", "os", "as", "um", "uma", "the", "de", "do", "da"]);

// Ornamento = inicial da primeira palavra que não é artigo.
function ornamento(titulo) {
  const palavra = titulo.split(/\s+/).find((p) => !ARTIGOS.has(p.toLowerCase())) ?? titulo;
  return palavra.charAt(0).toLowerCase();
}

function classeDoTitulo(titulo) {
  if (titulo.length > 34) return estilos.tituloLongo;
  if (titulo.length > 16) return estilos.tituloMedio;
  return "";
}

export default function CapaLivro({ livro, tamanho = "m" }) {
  const { fundo, tinta } = corDaCapa(livro.id_livro);
  const autor = livro.autores?.[0]?.nome ?? "";
  return (
    <div
      className={estilos.capa}
      style={{ "--escala": ESCALAS[tamanho], "--capa-fundo": fundo, "--capa-tinta": tinta }}
      role="img"
      aria-label={`Capa de ${livro.titulo}`}
    >
      <p className={estilos.autor}>{autor}</p>
      <span className={estilos.filete} />
      <p className={`${estilos.titulo} ${classeDoTitulo(livro.titulo)}`}>{livro.titulo}</p>
      <p className={estilos.ornamento}>{ornamento(livro.titulo)}</p>
      <p className={estilos.colecao}>Biblioteca virtual</p>
    </div>
  );
}
