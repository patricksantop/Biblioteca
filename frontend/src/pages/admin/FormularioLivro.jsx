import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import * as apiCatalogo from "../../api/catalogo";
import * as apiLivros from "../../api/livros";
import Aviso from "../../components/Aviso";
import Botao from "../../components/Botao";
import CabecalhoPagina from "../../components/CabecalhoPagina";
import Campo from "../../components/Campo";
import Chip from "../../components/Chip";
import MensagemEstado from "../../components/MensagemEstado";
import useDados from "../../util/useDados";
import estilos from "./FormularioLivro.module.css";

const VAZIO = {
  titulo: "",
  isbn: "",
  ano_publicacao: "",
  qtd_exemplares: "1",
  id_editora: "",
  ids_autores: [],
  ids_categorias: [],
};

const alternar = (lista, id) => (lista.includes(id) ? lista.filter((x) => x !== id) : [...lista, id]);

export default function FormularioLivro() {
  const { id } = useParams();
  const editando = Boolean(id);
  const navegar = useNavigate();

  const opcoes = useDados(
    () =>
      Promise.all(["editoras", "autores", "categorias"].map((recurso) => apiCatalogo.listar(recurso))).then(
        ([editoras, autores, categorias]) => ({ editoras, autores, categorias }),
      ),
    [],
  );
  const livro = useDados(() => (editando ? apiLivros.buscar(id) : Promise.resolve(null)), [id]);

  const [dados, setDados] = useState(VAZIO);
  const [filtroAutor, setFiltroAutor] = useState("");
  const [novoAutor, setNovoAutor] = useState("");
  const [autoresExtras, setAutoresExtras] = useState([]);
  const [erro, setErro] = useState(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!livro.dados) return;
    const l = livro.dados;
    setDados({
      titulo: l.titulo,
      isbn: l.isbn,
      ano_publicacao: l.ano_publicacao ?? "",
      qtd_exemplares: String(l.qtd_exemplares),
      id_editora: String(l.editora.id_editora),
      ids_autores: l.autores.map((a) => a.id_autor),
      ids_categorias: l.categorias.map((c) => c.id_categoria),
    });
  }, [livro.dados]);

  const autores = useMemo(() => [...(opcoes.dados?.autores ?? []), ...autoresExtras], [opcoes.dados, autoresExtras]);
  // Os já escolhidos vêm primeiro e não somem com o filtro.
  const escolhido = (a) => dados.ids_autores.includes(a.id_autor);
  const autoresFiltrados = autores
    .filter((a) => escolhido(a) || a.nome.toLowerCase().includes(filtroAutor.toLowerCase()))
    .sort((a, b) => escolhido(b) - escolhido(a));

  if (opcoes.carregando || livro.carregando) return <MensagemEstado>Carregando…</MensagemEstado>;
  if (opcoes.erro || livro.erro) return <Aviso tom="erro">{opcoes.erro ?? livro.erro}</Aviso>;

  const alterar = (campo) => (evento) => {
    const valor = evento.target.value;
    setDados((atual) => ({ ...atual, [campo]: valor }));
  };

  const cadastrarAutor = async () => {
    if (!novoAutor.trim()) return;
    try {
      const autor = await apiCatalogo.criar("autores", novoAutor.trim());
      setAutoresExtras([...autoresExtras, autor]);
      setDados((atual) => ({ ...atual, ids_autores: [...atual.ids_autores, autor.id_autor] }));
      setNovoAutor("");
    } catch (falha) {
      setErro(falha.message);
    }
  };

  const enviar = async (evento) => {
    evento.preventDefault();
    // Regra que o banco não garante: ao menos um autor e uma categoria.
    if (!dados.ids_autores.length || !dados.ids_categorias.length) {
      setErro("Escolha pelo menos um autor e uma categoria.");
      return;
    }
    const corpo = {
      titulo: dados.titulo.trim(),
      isbn: dados.isbn.trim(),
      ano_publicacao: dados.ano_publicacao === "" ? null : Number(dados.ano_publicacao),
      qtd_exemplares: Number(dados.qtd_exemplares),
      id_editora: Number(dados.id_editora),
      ids_autores: dados.ids_autores,
      ids_categorias: dados.ids_categorias,
    };
    setEnviando(true);
    setErro(null);
    try {
      const salvo = editando ? await apiLivros.atualizar(id, corpo) : await apiLivros.criar(corpo);
      navegar("/admin/livros", {
        state: { aviso: { tom: "sucesso", texto: `"${salvo.titulo}" ${editando ? "atualizado" : "cadastrado"}.` } },
      });
    } catch (falha) {
      setErro(falha.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      <CabecalhoPagina
        titulo={editando ? "Editar livro" : "Novo livro"}
        subtitulo={editando ? livro.dados.titulo : "Preencha os dados do livro."}
      />

      <form className={estilos.formulario} onSubmit={enviar}>
        <div className={estilos.grade}>
          <div className={estilos.largo}>
            <Campo rotulo="Título" required maxLength={200} value={dados.titulo} onChange={alterar("titulo")} />
          </div>
          <Campo
            rotulo="ISBN"
            required
            pattern="\d{13}"
            inputMode="numeric"
            ajuda="13 dígitos, sem hífens."
            value={dados.isbn}
            onChange={alterar("isbn")}
          />
          <Campo
            rotulo="Ano de publicação"
            type="number"
            min={1000}
            max={2100}
            value={dados.ano_publicacao}
            onChange={alterar("ano_publicacao")}
          />
          <Campo
            rotulo="Exemplares"
            type="number"
            required
            min={0}
            max={32767}
            ajuda={editando ? "Não pode ficar abaixo dos empréstimos em aberto." : undefined}
            value={dados.qtd_exemplares}
            onChange={alterar("qtd_exemplares")}
          />
          <Campo rotulo="Editora" como="select" required value={dados.id_editora} onChange={alterar("id_editora")}>
            <option value="">Escolha…</option>
            {opcoes.dados.editoras.map((e) => (
              <option key={e.id_editora} value={e.id_editora}>
                {e.nome}
              </option>
            ))}
          </Campo>
        </div>

        <fieldset className={estilos.grupo}>
          <legend>Categorias ({dados.ids_categorias.length})</legend>
          <div className={estilos.chips}>
            {opcoes.dados.categorias.map((c) => (
              <Chip
                key={c.id_categoria}
                selecionado={dados.ids_categorias.includes(c.id_categoria)}
                onClick={() =>
                  setDados((atual) => ({ ...atual, ids_categorias: alternar(atual.ids_categorias, c.id_categoria) }))
                }
              >
                {c.nome}
              </Chip>
            ))}
          </div>
        </fieldset>

        <fieldset className={estilos.grupo}>
          <legend>Autores ({dados.ids_autores.length})</legend>
          <input
            className={estilos.filtro}
            type="search"
            placeholder="Filtrar autores"
            value={filtroAutor}
            onChange={(e) => setFiltroAutor(e.target.value)}
          />
          <div className={estilos.listaAutores}>
            {autoresFiltrados.map((a) => (
              <label key={a.id_autor} className={estilos.autor}>
                <input
                  type="checkbox"
                  checked={dados.ids_autores.includes(a.id_autor)}
                  onChange={() =>
                    setDados((atual) => ({ ...atual, ids_autores: alternar(atual.ids_autores, a.id_autor) }))
                  }
                />
                {a.nome}
              </label>
            ))}
          </div>
          <div className={estilos.novoAutor}>
            <input
              className={estilos.filtro}
              placeholder="Autor que não está na lista"
              value={novoAutor}
              maxLength={150}
              onChange={(e) => setNovoAutor(e.target.value)}
            />
            <Botao variante="secundario" compacto onClick={cadastrarAutor} disabled={!novoAutor.trim()}>
              Cadastrar autor
            </Botao>
          </div>
        </fieldset>

        <Aviso tom="erro">{erro}</Aviso>
        <div className={estilos.acoes}>
          <Botao type="submit" disabled={enviando}>
            {enviando ? "Salvando…" : "Salvar livro"}
          </Botao>
          <Link to="/admin/livros">Cancelar</Link>
        </div>
      </form>
    </>
  );
}
