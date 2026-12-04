const CHAVE_TEMA = "biblioteca.tema";

// O index.html já aplica o tema salvo (ou o do sistema) antes do React carregar.
export const temaAtual = () => document.documentElement.dataset.tema ?? "claro";

export function definirTema(tema) {
  document.documentElement.dataset.tema = tema;
  localStorage.setItem(CHAVE_TEMA, tema);
}
