import arrowLeft from "../assets/icons/arrow-left.svg";
import book from "../assets/icons/book.svg";
import books from "../assets/icons/books.svg";
import chevronRight from "../assets/icons/chevron-right.svg";
import circleCheck from "../assets/icons/circle-check.svg";
import close from "../assets/icons/close.svg";
import compass from "../assets/icons/compass.svg";
import openBook from "../assets/icons/open-book.svg";
import search from "../assets/icons/search.svg";

// Tamanhos naturais dos SVGs exportados do Figma.
const ICONES = {
  "arrow-left": [arrowLeft, 17],
  book: [book, 24],
  books: [books, 20],
  "chevron-right": [chevronRight, 14],
  "circle-check": [circleCheck, 18],
  close: [close, 20],
  compass: [compass, 20],
  "open-book": [openBook, 20],
  search: [search, 18],
};

export default function Icone({ nome, rotulo = "" }) {
  const [src, tamanho] = ICONES[nome];
  return <img className="icone" src={src} alt={rotulo} width={tamanho} height={tamanho} />;
}
