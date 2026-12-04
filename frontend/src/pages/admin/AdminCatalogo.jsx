import { useState } from "react";
import * as apiCatalogo from "../../api/catalogo";
import Aviso from "../../components/Aviso";
import Botao from "../../components/Botao";
import CabecalhoPagina from "../../components/CabecalhoPagina";
import Chip from "../../components/Chip";
import MensagemEstado from "../../components/MensagemEstado";
import tabela from "../../components/Tabela.module.css";
import useDados from "../../util/useDados";
import estilos from "./AdminCatalogo.module.css";

const RECURSOS = {
  autores: { rotulo: "Autores", singular: "autor", chave: "id_autor", limite: 150 },
  categorias: { rotulo: "Categorias", singular: "categoria", chave: "id_categoria", limite: 100 },
  editoras: { rotulo: "Editoras", singular: "editora", chave: "id_editora", limite: 150 },
};

function LinhaItem({ item, recurso, onSalvo, onErro }) {
  const { chave, limite } = RECURSOS[recurso];
  const [editando, setEditando] = useState(false);
  const [nome, setNome] = useState(item.nome);

  const salvar = async (evento) => {
    evento.preventDefault();
    try {
      await apiCatalogo.renomear(recurso, item[chave], nome.trim());
      setEditando(false);
      onSalvo(`Renomeado para "${nome.trim()}".`);
    } catch (erro) {
      onErro(erro.message);
    }
  };

  if (!editando) {
    return (
      <tr>
        <td>{item.nome}</td>
        <td>
          <div className={tabela.acoes}>
            <Botao variante="secundario" compacto onClick={() => setEditando(true)}>
              Renomear
            </Botao>
          </div>
        </td>
      </tr>
    );
  }
  return (
    <tr>
      <td colSpan={2}>
        <form className={estilos.linhaForm} onSubmit={salvar}>
          <input
            className={estilos.entrada}
            aria-label="Novo nome"
            required
            maxLength={limite}
            value={nome}
            autoFocus
            onChange={(e) => setNome(e.target.value)}
          />
          <Botao type="submit" compacto>
            Salvar
          </Botao>
          <Botao
            variante="secundario"
            compacto
            onClick={() => {
              setNome(item.nome);
              setEditando(false);
            }}
          >
            Cancelar
          </Botao>
        </form>
      </td>
    </tr>
  );
}

export default function AdminCatalogo() {
  const [recurso, setRecurso] = useState("autores");
  const [busca, setBusca] = useState("");
  const [novo, setNovo] = useState("");
  const [aviso, setAviso] = useState(null);
  const config = RECURSOS[recurso];

  const lista = useDados(() => apiCatalogo.listar(recurso), [recurso]);
  const itens = (lista.dados ?? []).filter((item) => item.nome.toLowerCase().includes(busca.toLowerCase()));

  const sucesso = (texto) => {
    setAviso({ tom: "sucesso", texto });
    lista.recarregar();
  };
  const falha = (texto) => setAviso({ tom: "erro", texto });

  const criar = async (evento) => {
    evento.preventDefault();
    try {
      await apiCatalogo.criar(recurso, novo.trim());
      setNovo("");
      sucesso(`"${novo.trim()}" cadastrado(a).`);
    } catch (erro) {
      falha(erro.message);
    }
  };

  return (
    <>
      <CabecalhoPagina titulo="Autores, categorias e editoras" subtitulo="Cadastre e renomeie os itens do catálogo." />

      <div className={estilos.abas}>
        {Object.entries(RECURSOS).map(([chave, { rotulo }]) => (
          <Chip
            key={chave}
            selecionado={recurso === chave}
            onClick={() => {
              setRecurso(chave);
              setBusca("");
              setAviso(null);
            }}
          >
            {rotulo}
          </Chip>
        ))}
      </div>

      <form className={estilos.novo} onSubmit={criar}>
        <input
          className={estilos.entrada}
          aria-label={`Nome do(a) novo(a) ${config.singular}`}
          placeholder={`Novo(a) ${config.singular}`}
          required
          maxLength={config.limite}
          value={novo}
          onChange={(e) => setNovo(e.target.value)}
        />
        <Botao type="submit">Adicionar</Botao>
        <input
          className={`${estilos.entrada} ${estilos.busca}`}
          type="search"
          aria-label="Filtrar"
          placeholder="Filtrar pelo nome"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
      </form>

      {aviso && <Aviso tom={aviso.tom}>{aviso.texto}</Aviso>}
      {lista.erro && <Aviso tom="erro">{lista.erro}</Aviso>}
      {lista.carregando && !lista.dados && <MensagemEstado>Carregando…</MensagemEstado>}

      {lista.dados && (
        <div className={tabela.envoltorio}>
          <table className={tabela.tabela}>
            <thead>
              <tr>
                <th>
                  {config.rotulo} ({itens.length})
                </th>
                <th aria-label="Ações" />
              </tr>
            </thead>
            <tbody>
              {itens.map((item) => (
                <LinhaItem
                  key={`${recurso}-${item[config.chave]}`}
                  item={item}
                  recurso={recurso}
                  onSalvo={sucesso}
                  onErro={falha}
                />
              ))}
            </tbody>
          </table>
          {itens.length === 0 && <MensagemEstado>Nada encontrado.</MensagemEstado>}
        </div>
      )}
      <p className={tabela.secundario}>Para preservar o catálogo, itens não podem ser excluídos.</p>
    </>
  );
}
