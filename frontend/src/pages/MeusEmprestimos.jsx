import { useState } from "react";
import { Link } from "react-router-dom";
import * as apiEmprestimos from "../api/emprestimos";
import Aviso from "../components/Aviso";
import BarraProgresso from "../components/BarraProgresso";
import Botao from "../components/Botao";
import CabecalhoPagina from "../components/CabecalhoPagina";
import CapaLivro from "../components/CapaLivro";
import Etiqueta from "../components/Etiqueta";
import MensagemEstado from "../components/MensagemEstado";
import Secao from "../components/Secao";
import { diasAte, formatarData, fracaoDoPrazo, situacaoEmprestimo } from "../util/formatos";
import useDados from "../util/useDados";
import estilos from "./MeusEmprestimos.module.css";

function textoPrazo(emprestimo) {
  const dias = diasAte(emprestimo.data_prevista);
  if (dias < 0) return `Venceu há ${-dias} dia(s)`;
  if (dias === 0) return "Vence hoje";
  return `Faltam ${dias} dia(s)`;
}

function CartaoEmprestimo({ emprestimo, onDevolver, devolvendo }) {
  const situacao = situacaoEmprestimo(emprestimo);
  return (
    <article className={estilos.cartao}>
      <CapaLivro livro={emprestimo.livro} tamanho="p" />
      <div className={estilos.detalhes}>
        <div className={estilos.linhaTitulo}>
          <Link to={`/livros/${emprestimo.livro.id_livro}`} className={estilos.titulo}>
            {emprestimo.livro.titulo}
          </Link>
          <Etiqueta tom={situacao.tom}>{situacao.rotulo}</Etiqueta>
        </div>
        <p className={estilos.datas}>
          Emprestado em {formatarData(emprestimo.data_emprestimo)} · devolver até{" "}
          {formatarData(emprestimo.data_prevista)}
        </p>
        <div className={estilos.prazo}>
          <BarraProgresso
            fracao={fracaoDoPrazo(emprestimo.data_emprestimo, emprestimo.data_prevista)}
            perigo={emprestimo.em_atraso}
            rotulo="Prazo usado"
          />
          <span>{textoPrazo(emprestimo)}</span>
        </div>
      </div>
      <Botao variante="secundario" onClick={() => onDevolver(emprestimo)} disabled={devolvendo}>
        {devolvendo ? "Devolvendo…" : "Devolver"}
      </Botao>
    </article>
  );
}

export default function MeusEmprestimos() {
  const lista = useDados(() => apiEmprestimos.meus(), []);
  const [aviso, setAviso] = useState(null);
  const [devolvendo, setDevolvendo] = useState(null);

  const devolver = async (emprestimo) => {
    setDevolvendo(emprestimo.id_emprestimo);
    setAviso(null);
    try {
      await apiEmprestimos.devolver(emprestimo.id_emprestimo);
      setAviso({ tom: "sucesso", texto: `"${emprestimo.livro.titulo}" devolvido. Obrigado!` });
      lista.recarregar();
    } catch (erro) {
      setAviso({ tom: "erro", texto: erro.message });
    } finally {
      setDevolvendo(null);
    }
  };

  const abertos = lista.dados?.filter((e) => !e.data_devolucao) ?? [];
  const devolvidos = lista.dados?.filter((e) => e.data_devolucao) ?? [];
  const atrasados = abertos.filter((e) => e.em_atraso).length;

  const subtitulo = lista.dados
    ? `${abertos.length} em aberto${atrasados ? `, ${atrasados} em atraso` : ""}.`
    : "Seus livros e prazos.";

  return (
    <>
      <CabecalhoPagina titulo="Meus empréstimos" subtitulo={subtitulo} />
      {aviso && <Aviso tom={aviso.tom}>{aviso.texto}</Aviso>}

      {lista.carregando && !lista.dados && <MensagemEstado>Carregando empréstimos…</MensagemEstado>}
      {lista.erro && <MensagemEstado>{lista.erro}</MensagemEstado>}

      {lista.dados && (
        <>
          <Secao titulo="Em aberto">
            {abertos.length === 0 ? (
              <MensagemEstado>
                Nenhum livro com você agora. <Link to="/">Descobrir livros</Link>
              </MensagemEstado>
            ) : (
              <div className={estilos.lista}>
                {abertos.map((emprestimo) => (
                  <CartaoEmprestimo
                    key={emprestimo.id_emprestimo}
                    emprestimo={emprestimo}
                    onDevolver={devolver}
                    devolvendo={devolvendo === emprestimo.id_emprestimo}
                  />
                ))}
              </div>
            )}
          </Secao>

          <Secao titulo="Histórico">
            {devolvidos.length === 0 ? (
              <MensagemEstado>Nenhum empréstimo devolvido ainda.</MensagemEstado>
            ) : (
              <ul className={estilos.historico}>
                {devolvidos.map((emprestimo) => (
                  <li key={emprestimo.id_emprestimo}>
                    <Link to={`/livros/${emprestimo.livro.id_livro}`}>{emprestimo.livro.titulo}</Link>
                    <span>
                      {formatarData(emprestimo.data_emprestimo)} → {formatarData(emprestimo.data_devolucao)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Secao>
        </>
      )}
    </>
  );
}
