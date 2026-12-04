import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import * as apiEmprestimos from "../api/emprestimos";
import * as apiLivros from "../api/livros";
import Aviso from "../components/Aviso";
import Botao from "../components/Botao";
import CapaLivro from "../components/CapaLivro";
import Chip from "../components/Chip";
import FatoLivro from "../components/FatoLivro";
import Icone from "../components/Icone";
import MensagemEstado from "../components/MensagemEstado";
import Secao from "../components/Secao";
import { useAutenticacao } from "../contexto/Autenticacao";
import { formatarData, nomesAutores } from "../util/formatos";
import useDados from "../util/useDados";
import estilos from "./DetalhesLivro.module.css";

function Acoes({ livro, meuEmprestimo, onEmprestar, enviando }) {
  const { usuario } = useAutenticacao();
  if (!usuario) {
    return (
      <Botao para="/entrar" state={{ voltarPara: `/livros/${livro.id_livro}` }}>
        Entrar para emprestar
      </Botao>
    );
  }
  if (meuEmprestimo) {
    return (
      <>
        <Botao variante="secundario" disabled>
          ✓&nbsp; Emprestado com você
        </Botao>
        <p className={estilos.nota}>
          Devolva até {formatarData(meuEmprestimo.data_prevista)}.{" "}
          <Link to="/meus-emprestimos">Ver meus empréstimos</Link>
        </p>
      </>
    );
  }
  if (livro.disponiveis === 0) {
    return <Botao disabled>Indisponível no momento</Botao>;
  }
  return (
    <Botao onClick={onEmprestar} disabled={enviando}>
      {enviando ? "Emprestando…" : "Emprestar"}
    </Botao>
  );
}

export default function DetalhesLivro() {
  const { id } = useParams();
  const { usuario, temPerfil } = useAutenticacao();
  const [aviso, setAviso] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const livro = useDados(() => apiLivros.buscar(id), [id]);
  const meus = useDados(
    () => (usuario ? apiEmprestimos.meus("aberto") : Promise.resolve([])),
    [usuario?.id_usuario],
  );

  if (livro.carregando && !livro.dados) return <MensagemEstado>Carregando livro…</MensagemEstado>;
  if (livro.erro) {
    return (
      <MensagemEstado>
        {livro.erro}. <Link to="/">Voltar para Descobrir</Link>
      </MensagemEstado>
    );
  }

  const dados = livro.dados;
  const meuEmprestimo = meus.dados?.find((e) => e.livro.id_livro === dados.id_livro);

  const emprestar = async () => {
    setEnviando(true);
    setAviso(null);
    try {
      const novo = await apiEmprestimos.emprestar(dados.id_livro);
      setAviso({ tom: "sucesso", texto: `Empréstimo feito! Devolva até ${formatarData(novo.data_prevista)}.` });
      livro.recarregar();
      meus.recarregar();
    } catch (erro) {
      setAviso({ tom: "erro", texto: erro.message });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      <nav className={estilos.migalhas} aria-label="Caminho">
        <Link to="/" className={estilos.voltar}>
          <Icone nome="arrow-left" /> Descobrir
        </Link>
        <Icone nome="chevron-right" />
        <span>{dados.titulo}</span>
      </nav>

      <section className={estilos.visao}>
        <div className={estilos.vitrine}>
          <CapaLivro livro={dados} tamanho="g" />
        </div>

        <div className={estilos.introducao}>
          <p className={estilos.sobretitulo}>{dados.categorias.map((c) => c.nome).join("  /  ")}</p>
          <h1 className={estilos.titulo}>{dados.titulo}</h1>
          <p className={estilos.autores}>{nomesAutores(dados.autores)}</p>

          <div className={estilos.fatos}>
            <FatoLivro valor={dados.ano_publicacao ?? "—"} legenda="Ano desta edição" />
            <FatoLivro valor={dados.qtd_exemplares} legenda="Exemplares no acervo" />
            <FatoLivro valor={dados.disponiveis} legenda="Disponíveis agora" />
          </div>

          <div className={estilos.acoes}>
            <Acoes livro={dados} meuEmprestimo={meuEmprestimo} onEmprestar={emprestar} enviando={enviando} />
            {temPerfil("admin") && (
              <Botao variante="secundario" para={`/admin/livros/${dados.id_livro}/editar`}>
                Editar livro
              </Botao>
            )}
          </div>
          {aviso && <Aviso tom={aviso.tom}>{aviso.texto}</Aviso>}
          <p className={estilos.nota}>Prazo de empréstimo: 14 dias.</p>
        </div>
      </section>

      <Secao titulo="Ficha do livro">
        <dl className={estilos.ficha}>
          <dt>Editora</dt>
          <dd>{dados.editora.nome}</dd>
          <dt>ISBN</dt>
          <dd>{dados.isbn}</dd>
          <dt>Autores</dt>
          <dd>{nomesAutores(dados.autores)}</dd>
          <dt>Categorias</dt>
          <dd className={estilos.chips}>
            {dados.categorias.map((categoria) => (
              <Chip key={categoria.id_categoria}>{categoria.nome}</Chip>
            ))}
          </dd>
        </dl>
      </Secao>
    </>
  );
}
