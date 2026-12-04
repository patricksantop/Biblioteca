import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import * as apiCatalogo from "../api/catalogo";
import * as apiLivros from "../api/livros";
import BannerDestaque from "../components/BannerDestaque";
import CabecalhoPagina from "../components/CabecalhoPagina";
import CampoBusca from "../components/CampoBusca";
import Chip from "../components/Chip";
import MensagemEstado from "../components/MensagemEstado";
import Paginacao from "../components/Paginacao";
import PrateleiraLivros from "../components/PrateleiraLivros";
import Secao from "../components/Secao";
import useDados from "../util/useDados";
import estilos from "./Descobrir.module.css";

const TAMANHO_PAGINA = 20;

const diaDoAno = () => {
  const hoje = new Date();
  return Math.floor((hoje - new Date(hoje.getFullYear(), 0, 0)) / 86_400_000);
};

// O "livro do dia" troca diariamente entre os disponíveis (a API não tem destaque editorial).
async function carregarLivroDoDia() {
  const { itens } = await apiLivros.listar({ disponivel: true, tamanho: 100 });
  return itens.length ? itens[diaDoAno() % itens.length] : null;
}

export default function Descobrir() {
  const [parametros, setParametros] = useSearchParams();
  const busca = parametros.get("busca") ?? "";
  const idCategoria = parametros.get("categoria") ?? "";
  const soDisponiveis = parametros.get("disponivel") === "1";
  const pagina = Number(parametros.get("pagina") ?? 1);
  const filtrando = Boolean(busca || idCategoria || soDisponiveis);

  const [textoBusca, setTextoBusca] = useState(busca);

  const mudar = (novos) => {
    const proximo = new URLSearchParams(parametros);
    Object.entries(novos).forEach(([chave, valor]) => (valor ? proximo.set(chave, valor) : proximo.delete(chave)));
    if (!("pagina" in novos)) proximo.delete("pagina");
    setParametros(proximo, { replace: true });
  };

  // Espera a pessoa parar de digitar antes de buscar.
  useEffect(() => {
    if (textoBusca === busca) return;
    const espera = setTimeout(() => mudar({ busca: textoBusca.trim() }), 300);
    return () => clearTimeout(espera);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textoBusca]);

  const categorias = useDados(() => apiCatalogo.listar("categorias"), []);
  const destaque = useDados(carregarLivroDoDia, []);
  const lista = useDados(
    () =>
      apiLivros.listar({
        busca,
        id_categoria: idCategoria,
        disponivel: soDisponiveis || undefined,
        pagina,
        tamanho: TAMANHO_PAGINA,
      }),
    [busca, idCategoria, soDisponiveis, pagina],
  );

  const tituloSecao = filtrando
    ? `${lista.dados?.total ?? "…"} livro(s) encontrado(s)`
    : "Todo o acervo";

  return (
    <>
      <CabecalhoPagina titulo="Descobrir" subtitulo="Encontre sua próxima leitura.">
        <CampoBusca
          valor={textoBusca}
          onMudar={setTextoBusca}
          rotulo="Buscar livros"
          placeholder="Buscar por título ou autor"
        />
      </CabecalhoPagina>

      {!filtrando && pagina === 1 && destaque.dados && (
        <BannerDestaque sobretitulo="Livro do dia" livro={destaque.dados} />
      )}

      <div className={estilos.filtros}>
        <Chip selecionado={!idCategoria} onClick={() => mudar({ categoria: "" })}>
          Todas
        </Chip>
        {categorias.dados?.map((categoria) => (
          <Chip
            key={categoria.id_categoria}
            selecionado={idCategoria === String(categoria.id_categoria)}
            onClick={() => mudar({ categoria: String(categoria.id_categoria) })}
          >
            {categoria.nome}
          </Chip>
        ))}
        <label className={estilos.disponiveis}>
          <input
            type="checkbox"
            checked={soDisponiveis}
            onChange={(evento) => mudar({ disponivel: evento.target.checked ? "1" : "" })}
          />
          Só disponíveis
        </label>
      </div>

      <Secao titulo={tituloSecao}>
        {lista.carregando && !lista.dados && <MensagemEstado>Carregando livros…</MensagemEstado>}
        {lista.erro && <MensagemEstado>{lista.erro}</MensagemEstado>}
        {lista.dados?.itens.length === 0 && (
          <MensagemEstado>Nenhum livro encontrado. Tente outra busca ou categoria.</MensagemEstado>
        )}
        {lista.dados?.itens.length > 0 && <PrateleiraLivros livros={lista.dados.itens} />}
        {lista.dados && (
          <Paginacao
            pagina={pagina}
            tamanho={TAMANHO_PAGINA}
            total={lista.dados.total}
            onMudar={(nova) => mudar({ pagina: String(nova) })}
          />
        )}
      </Secao>

      <footer className={estilos.rodape}>
        <p>Bons livros. Um canto tranquilo da internet.</p>
        <p className={estilos.rodapeSobretitulo}>Acervo da biblioteca</p>
      </footer>
    </>
  );
}
