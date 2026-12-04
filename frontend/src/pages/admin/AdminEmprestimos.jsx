import { useState } from "react";
import { Link } from "react-router-dom";
import * as apiEmprestimos from "../../api/emprestimos";
import Aviso from "../../components/Aviso";
import Botao from "../../components/Botao";
import CabecalhoPagina from "../../components/CabecalhoPagina";
import Chip from "../../components/Chip";
import Etiqueta from "../../components/Etiqueta";
import MensagemEstado from "../../components/MensagemEstado";
import Paginacao from "../../components/Paginacao";
import tabela from "../../components/Tabela.module.css";
import { formatarData, situacaoEmprestimo } from "../../util/formatos";
import useDados from "../../util/useDados";

const TAMANHO_PAGINA = 20;
const FILTROS = [["", "Todos"], ["aberto", "Em aberto"], ["atrasado", "Em atraso"], ["devolvido", "Devolvidos"]];

export default function AdminEmprestimos() {
  const [situacao, setSituacao] = useState("");
  const [pagina, setPagina] = useState(1);
  const [aviso, setAviso] = useState(null);

  const lista = useDados(
    () => apiEmprestimos.listar({ situacao, pagina, tamanho: TAMANHO_PAGINA }),
    [situacao, pagina],
  );

  const devolver = async (emprestimo) => {
    const pergunta = `Registrar a devolução de "${emprestimo.livro.titulo}" por ${emprestimo.usuario.nome}?`;
    if (!window.confirm(pergunta)) return;
    try {
      await apiEmprestimos.devolver(emprestimo.id_emprestimo);
      setAviso({ tom: "sucesso", texto: "Devolução registrada." });
      lista.recarregar();
    } catch (erro) {
      setAviso({ tom: "erro", texto: erro.message });
    }
  };

  return (
    <>
      <CabecalhoPagina
        titulo="Empréstimos"
        subtitulo={lista.dados ? `${lista.dados.total} empréstimo(s) neste filtro.` : "Todos os empréstimos."}
      />

      <div className={tabela.filtros}>
        {FILTROS.map(([valor, rotulo]) => (
          <Chip
            key={valor}
            selecionado={situacao === valor}
            onClick={() => {
              setSituacao(valor);
              setPagina(1);
            }}
          >
            {rotulo}
          </Chip>
        ))}
      </div>

      {aviso && <Aviso tom={aviso.tom}>{aviso.texto}</Aviso>}
      {lista.erro && <Aviso tom="erro">{lista.erro}</Aviso>}
      {lista.carregando && !lista.dados && <MensagemEstado>Carregando…</MensagemEstado>}

      {lista.dados && (
        <>
          <div className={tabela.envoltorio}>
            <table className={tabela.tabela}>
              <thead>
                <tr>
                  <th>Livro</th>
                  <th>Usuário</th>
                  <th>Emprestado</th>
                  <th>Prazo</th>
                  <th>Situação</th>
                  <th aria-label="Ações" />
                </tr>
              </thead>
              <tbody>
                {lista.dados.itens.map((emprestimo) => {
                  const estado = situacaoEmprestimo(emprestimo);
                  return (
                    <tr key={emprestimo.id_emprestimo}>
                      <td>
                        <Link to={`/livros/${emprestimo.livro.id_livro}`}>{emprestimo.livro.titulo}</Link>
                      </td>
                      <td>
                        {emprestimo.usuario.nome}
                        <p className={tabela.secundario}>{emprestimo.usuario.email}</p>
                      </td>
                      <td>{formatarData(emprestimo.data_emprestimo)}</td>
                      <td>
                        {formatarData(emprestimo.data_prevista)}
                        {emprestimo.data_devolucao && (
                          <p className={tabela.secundario}>devolvido em {formatarData(emprestimo.data_devolucao)}</p>
                        )}
                      </td>
                      <td>
                        <Etiqueta tom={estado.tom}>{estado.rotulo}</Etiqueta>
                      </td>
                      <td>
                        <div className={tabela.acoes}>
                          {!emprestimo.data_devolucao && (
                            <Botao variante="secundario" compacto onClick={() => devolver(emprestimo)}>
                              Registrar devolução
                            </Botao>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {lista.dados.itens.length === 0 && <MensagemEstado>Nenhum empréstimo neste filtro.</MensagemEstado>}
          </div>
          <Paginacao pagina={pagina} tamanho={TAMANHO_PAGINA} total={lista.dados.total} onMudar={setPagina} />
        </>
      )}
    </>
  );
}
