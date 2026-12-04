import { useEffect, useState } from "react";
import * as apiUsuarios from "../../api/usuarios";
import Aviso from "../../components/Aviso";
import CabecalhoPagina from "../../components/CabecalhoPagina";
import CampoBusca from "../../components/CampoBusca";
import Chip from "../../components/Chip";
import MensagemEstado from "../../components/MensagemEstado";
import Paginacao from "../../components/Paginacao";
import tabela from "../../components/Tabela.module.css";
import { useAutenticacao } from "../../contexto/Autenticacao";
import { formatarData, ROTULO_PERFIL } from "../../util/formatos";
import useDados from "../../util/useDados";
import estilos from "./AdminUsuarios.module.css";

const TAMANHO_PAGINA = 20;
const FILTROS = [["", "Todos"], ["leitor", "Leitores"], ["admin", "Admins"], ["superadmin", "Superadmins"]];

// Espelha as regras do backend (CLAUDE.md, "Perfis e permissões"); a API valida de novo.
function perfisPermitidos(eu, alvo) {
  if (eu.id_usuario === alvo.id_usuario) return [];
  if (eu.perfil === "superadmin") return ["leitor", "admin", "superadmin"];
  if (alvo.perfil === "superadmin") return [];
  return ["leitor", "admin"];
}

export default function AdminUsuarios() {
  const { usuario: eu } = useAutenticacao();
  const [texto, setTexto] = useState("");
  const [busca, setBusca] = useState("");
  const [perfil, setPerfil] = useState("");
  const [pagina, setPagina] = useState(1);
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    const espera = setTimeout(() => {
      setBusca(texto.trim());
      setPagina(1);
    }, 300);
    return () => clearTimeout(espera);
  }, [texto]);

  const lista = useDados(
    () => apiUsuarios.listar({ busca, perfil, pagina, tamanho: TAMANHO_PAGINA }),
    [busca, perfil, pagina],
  );

  const alterar = async (alvo, novoPerfil) => {
    const pergunta = `Mudar ${alvo.nome} de ${ROTULO_PERFIL[alvo.perfil]} para ${ROTULO_PERFIL[novoPerfil]}?`;
    if (!window.confirm(pergunta)) return;
    try {
      await apiUsuarios.alterarPerfil(alvo.id_usuario, novoPerfil);
      setAviso({ tom: "sucesso", texto: `${alvo.nome} agora é ${ROTULO_PERFIL[novoPerfil]}.` });
      lista.recarregar();
    } catch (erro) {
      setAviso({ tom: "erro", texto: erro.message });
    }
  };

  return (
    <>
      <CabecalhoPagina titulo="Usuários" subtitulo="Consulte os usuários e gerencie os perfis de acesso.">
        <CampoBusca valor={texto} onMudar={setTexto} rotulo="Buscar usuários" placeholder="Nome ou e-mail" />
      </CabecalhoPagina>

      <div className={tabela.filtros}>
        {FILTROS.map(([valor, rotulo]) => (
          <Chip
            key={valor}
            selecionado={perfil === valor}
            onClick={() => {
              setPerfil(valor);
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
                  <th>Usuário</th>
                  <th>Cadastro</th>
                  <th>Perfil</th>
                </tr>
              </thead>
              <tbody>
                {lista.dados.itens.map((alvo) => {
                  const permitidos = perfisPermitidos(eu, alvo);
                  return (
                    <tr key={alvo.id_usuario}>
                      <td>
                        {alvo.nome}
                        {alvo.id_usuario === eu.id_usuario && <span className={tabela.secundario}> (você)</span>}
                        <p className={tabela.secundario}>{alvo.email}</p>
                      </td>
                      <td>{formatarData(alvo.data_cadastro)}</td>
                      <td>
                        {permitidos.length ? (
                          <select
                            className={estilos.perfil}
                            aria-label={`Perfil de ${alvo.nome}`}
                            value={alvo.perfil}
                            onChange={(e) => alterar(alvo, e.target.value)}
                          >
                            {permitidos.map((p) => (
                              <option key={p} value={p}>
                                {ROTULO_PERFIL[p]}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span title="Você não pode alterar este perfil">{ROTULO_PERFIL[alvo.perfil]}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {lista.dados.itens.length === 0 && <MensagemEstado>Nenhum usuário encontrado.</MensagemEstado>}
          </div>
          <Paginacao pagina={pagina} tamanho={TAMANHO_PAGINA} total={lista.dados.total} onMudar={setPagina} />
        </>
      )}
    </>
  );
}
