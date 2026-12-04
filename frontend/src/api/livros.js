import { requisicao } from "./cliente";

export const listar = (parametros) => requisicao("/livros", { parametros });

export const buscar = (id) => requisicao(`/livros/${id}`);

export const criar = (dados) => requisicao("/livros", { metodo: "POST", corpo: dados });

export const atualizar = (id, dados) => requisicao(`/livros/${id}`, { metodo: "PUT", corpo: dados });

export const excluir = (id) => requisicao(`/livros/${id}`, { metodo: "DELETE" });
