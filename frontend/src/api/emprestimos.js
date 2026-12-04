import { requisicao } from "./cliente";

export const emprestar = (idLivro) =>
  requisicao("/emprestimos", { metodo: "POST", corpo: { id_livro: idLivro } });

export const meus = (situacao) => requisicao("/emprestimos/meus", { parametros: { situacao } });

export const devolver = (id) => requisicao(`/emprestimos/${id}/devolucao`, { metodo: "POST" });

export const listar = (parametros) => requisicao("/emprestimos", { parametros });
