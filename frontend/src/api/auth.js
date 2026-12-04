import { requisicao } from "./cliente";

export const entrar = (email, senha) =>
  requisicao("/auth/login", { metodo: "POST", formulario: { username: email, password: senha } });

export const registrar = (dados) => requisicao("/auth/registro", { metodo: "POST", corpo: dados });
