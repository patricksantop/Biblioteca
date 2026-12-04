import { requisicao } from "./cliente";

// recurso: "autores" | "categorias" | "editoras"
export const listar = (recurso, busca) => requisicao(`/${recurso}`, { parametros: { busca } });

export const criar = (recurso, nome) => requisicao(`/${recurso}`, { metodo: "POST", corpo: { nome } });

export const renomear = (recurso, id, nome) =>
  requisicao(`/${recurso}/${id}`, { metodo: "PUT", corpo: { nome } });
