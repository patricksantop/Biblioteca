const URL_API = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";
const CHAVE_TOKEN = "biblioteca.token";

export const lerToken = () => localStorage.getItem(CHAVE_TOKEN);
export const guardarToken = (token) => localStorage.setItem(CHAVE_TOKEN, token);
export const apagarToken = () => localStorage.removeItem(CHAVE_TOKEN);

export class ErroApi extends Error {
  constructor(status, mensagem) {
    super(mensagem);
    this.status = status;
  }
}

const NOMES_CAMPOS = {
  nome: "Nome",
  email: "E-mail",
  senha: "Senha",
  titulo: "Título",
  isbn: "ISBN",
  ano_publicacao: "Ano de publicação",
  qtd_exemplares: "Exemplares",
  id_editora: "Editora",
  ids_autores: "Autores",
  ids_categorias: "Categorias",
  perfil: "Perfil",
};

// Erros de validação do Pydantic (422) chegam em inglês; traduz os tipos usados neste projeto.
function traduzirValidacao({ type, ctx = {}, msg }) {
  switch (type) {
    case "missing":
      return "é obrigatório";
    case "string_too_short":
      return ctx.min_length === 1 ? "não pode ficar vazio" : `precisa ter pelo menos ${ctx.min_length} caracteres`;
    case "string_too_long":
      return `pode ter no máximo ${ctx.max_length} caracteres`;
    case "too_short":
      return "escolha pelo menos um";
    case "string_pattern_mismatch":
      return "está em um formato inválido";
    case "greater_than_equal":
      return `deve ser no mínimo ${ctx.ge}`;
    case "less_than_equal":
      return `deve ser no máximo ${ctx.le}`;
    case "int_parsing":
      return "deve ser um número inteiro";
    case "literal_error":
      return "tem um valor inválido";
    case "value_error":
      return msg.replace(/^Value error, /, "");
    default:
      return msg;
  }
}

// A API devolve "detail" como texto ou, em erro de validação (422), como lista.
function mensagemDoErro(corpo, status) {
  const detalhe = corpo?.detail;
  if (typeof detalhe === "string") return detalhe;
  if (Array.isArray(detalhe)) {
    return detalhe
      .map((erro) => {
        const campo = erro.loc?.at(-1);
        return `${NOMES_CAMPOS[campo] ?? campo ?? "Campo"} ${traduzirValidacao(erro)}.`;
      })
      .join(" ");
  }
  if (status === 0) return "Não foi possível falar com a API. Ela está rodando?";
  return `Erro inesperado (${status})`;
}

/**
 * Chama a API. `corpo` vai como JSON; `formulario` como x-www-form-urlencoded (login).
 * Lança ErroApi com a mensagem do servidor quando a resposta não é 2xx.
 */
export async function requisicao(caminho, { metodo = "GET", corpo, formulario, parametros } = {}) {
  const url = new URL(URL_API + caminho);
  Object.entries(parametros ?? {}).forEach(([chave, valor]) => {
    if (valor !== undefined && valor !== null && valor !== "") url.searchParams.set(chave, valor);
  });

  const cabecalhos = {};
  const token = lerToken();
  if (token) cabecalhos.Authorization = `Bearer ${token}`;

  let conteudo;
  if (corpo !== undefined) {
    cabecalhos["Content-Type"] = "application/json";
    conteudo = JSON.stringify(corpo);
  } else if (formulario) {
    conteudo = new URLSearchParams(formulario);
  }

  let resposta;
  try {
    resposta = await fetch(url, { method: metodo, headers: cabecalhos, body: conteudo });
  } catch {
    throw new ErroApi(0, mensagemDoErro(null, 0));
  }

  if (resposta.status === 204) return null;
  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok) throw new ErroApi(resposta.status, mensagemDoErro(dados, resposta.status));
  return dados;
}
