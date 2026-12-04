import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import * as apiLivros from "../../api/livros";
import Aviso from "../../components/Aviso";
import Botao from "../../components/Botao";
import CabecalhoPagina from "../../components/CabecalhoPagina";
import CampoBusca from "../../components/CampoBusca";
import CapaLivro from "../../components/CapaLivro";
import MensagemEstado from "../../components/MensagemEstado";
import Paginacao from "../../components/Paginacao";
import tabela from "../../components/Tabela.module.css";
import { nomesAutores } from "../../util/formatos";
import useDados from "../../util/useDados";

const TAMANHO_PAGINA = 20;

export default function AdminLivros() {
  const local = useLocation();
  const [texto, setTexto] = useState("");
  const [busca, setBusca] = useState("");
  const [pagina, setPagina] = useState(1);
  const [aviso, setAviso] = useState(local.state?.aviso ?? null);

  useEffect(() => {
    const espera = setTimeout(() => {
      setBusca(texto.trim());
      setPagina(1);
    }, 300);
    return () => clearTimeout(espera);
  }, [texto]);

  const lista = useDados(
    () => apiLivros.listar({ busca, pagina, tamanho: TAMANHO_PAGINA }),
    [busca, pagina],
  );

  const excluir = async (livro) => {
    if (!window.confirm(`Excluir "${livro.titulo}"? Esta ação não pode ser desfeita.`)) return;
    try {
      await apiLivros.excluir(livro.id_livro);
      setAviso({ tom: "sucesso", texto: `"${livro.titulo}" excluído.` });
      lista.recarregar();
    } catch (erro) {
      setAviso({ tom: "erro", texto: erro.message });
    }
  };

  return (
    <>
      <CabecalhoPagina titulo="Livros" subtitulo="Cadastre, edite e exclua livros do acervo.">
        <CampoBusca valor={texto} onMudar={setTexto} rotulo="Buscar livros" placeholder="Título ou autor" />
        <Botao para="/admin/livros/novo">Novo livro</Botao>
      </CabecalhoPagina>

      {aviso && <Aviso tom={aviso.tom}>{aviso.texto}</Aviso>}
      {lista.erro && <Aviso tom="erro">{lista.erro}</Aviso>}
      {lista.carregando && !lista.dados && <MensagemEstado>Carregando…</MensagemEstado>}

      {lista.dados && (
        <>
          <div className={tabela.envoltorio}>
            <table className={tabela.tabela}>
              <thead>
                <tr>
                  <th aria-label="Capa" />
                  <th>Livro</th>
                  <th>ISBN</th>
                  <th>Editora</th>
                  <th>Exemplares</th>
                  <th aria-label="Ações" />
                </tr>
              </thead>
              <tbody>
                {lista.dados.itens.map((livro) => (
                  <tr key={livro.id_livro}>
                    <td>
                      <CapaLivro livro={livro} tamanho="p" />
                    </td>
                    <td>
                      <Link to={`/livros/${livro.id_livro}`}>{livro.titulo}</Link>
                      <p className={tabela.secundario}>
                        {nomesAutores(livro.autores)}
                        {livro.ano_publicacao ? ` · ${livro.ano_publicacao}` : ""}
                      </p>
                    </td>
                    <td>{livro.isbn}</td>
                    <td>{livro.editora.nome}</td>
                    <td>
                      {livro.disponiveis} de {livro.qtd_exemplares}
                      <p className={tabela.secundario}>disponíveis</p>
                    </td>
                    <td>
                      <div className={tabela.acoes}>
                        <Botao variante="secundario" compacto para={`/admin/livros/${livro.id_livro}/editar`}>
                          Editar
                        </Botao>
                        <Botao variante="perigo" compacto onClick={() => excluir(livro)}>
                          Excluir
                        </Botao>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {lista.dados.itens.length === 0 && <MensagemEstado>Nenhum livro encontrado.</MensagemEstado>}
          </div>
          <Paginacao pagina={pagina} tamanho={TAMANHO_PAGINA} total={lista.dados.total} onMudar={setPagina} />
        </>
      )}
    </>
  );
}
