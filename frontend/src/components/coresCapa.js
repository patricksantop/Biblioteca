// Pares fixos de capa (DESIGN_SYSTEM.md, "Paleta das capas"): o mesmo livro tem sempre a mesma cor.
export const CORES_CAPA = [
  { fundo: "#183e36", tinta: "#e0cf9b" },
  { fundo: "#cfb99d", tinta: "#352f28" },
  { fundo: "#414b77", tinta: "#e8e4d6" },
  { fundo: "#ac4f36", tinta: "#f7e8c9" },
  { fundo: "#e3decd", tinta: "#373e33" },
];

export const corDaCapa = (idLivro) => CORES_CAPA[idLivro % CORES_CAPA.length];
