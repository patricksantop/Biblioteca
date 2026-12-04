import { requisicao } from "./cliente";

export const eu = () => requisicao("/usuarios/me");

export const listar = (parametros) => requisicao("/usuarios", { parametros });

export const alterarPerfil = (id, perfil) =>
  requisicao(`/usuarios/${id}/perfil`, { metodo: "PATCH", corpo: { perfil } });
