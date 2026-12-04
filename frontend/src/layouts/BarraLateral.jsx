import { Link, NavLink } from "react-router-dom";
import BotaoTema from "../components/BotaoTema";
import Icone from "../components/Icone";
import { useAutenticacao } from "../contexto/Autenticacao";
import { ROTULO_PERFIL } from "../util/formatos";
import estilos from "./BarraLateral.module.css";

const ITENS_ADMIN = [
  { para: "/admin/livros", rotulo: "Livros" },
  { para: "/admin/catalogo", rotulo: "Autores, categorias e editoras" },
  { para: "/admin/emprestimos", rotulo: "Empréstimos" },
  { para: "/admin/usuarios", rotulo: "Usuários" },
];

const classeNav = ({ isActive }) => `${estilos.nav} ${isActive ? estilos.ativo : ""}`;

// Nó 2:3. "Coleções" do protótipo virou a área de administração; a meta de leitura virou a conta.
export default function BarraLateral() {
  const { usuario, sair, temPerfil } = useAutenticacao();

  return (
    <aside className={estilos.barra}>
      <Link to="/" className={estilos.marca}>
        <Icone nome="book" />
        <span className={estilos.marcaTexto}>
          biblioteca <em>virtual</em>
        </span>
      </Link>

      <nav className={estilos.navegacao} aria-label="Principal">
        <NavLink to="/" end className={classeNav}>
          <Icone nome="compass" /> Descobrir
        </NavLink>
        {usuario && (
          <NavLink to="/meus-emprestimos" className={classeNav}>
            <Icone nome="books" /> Meus empréstimos
          </NavLink>
        )}
      </nav>

      {temPerfil("admin") && (
        <nav className={estilos.admin} aria-label="Administração">
          <p className={estilos.sobretitulo}>Administração</p>
          {ITENS_ADMIN.map((item) => (
            <NavLink
              key={item.para}
              to={item.para}
              className={({ isActive }) => `${estilos.linkAdmin} ${isActive ? estilos.linkAdminAtivo : ""}`}
            >
              {item.rotulo}
            </NavLink>
          ))}
        </nav>
      )}

      <div className={estilos.rodape}>
        <BotaoTema />
      </div>

      <div className={estilos.conta}>
        {usuario ? (
          <>
            <div className={estilos.contaCabecalho}>
              <Icone nome="circle-check" />
              <span className={estilos.contaNome}>{usuario.nome}</span>
            </div>
            <p className={estilos.contaDetalhe}>
              {ROTULO_PERFIL[usuario.perfil]} · {usuario.email}
            </p>
            <button type="button" className={estilos.sair} onClick={sair}>
              Sair
            </button>
          </>
        ) : (
          <>
            <p className={estilos.contaNome}>Pegue livros emprestados</p>
            <p className={estilos.contaDetalhe}>Entre para emprestar e acompanhar seus prazos.</p>
            <div className={estilos.contaAcoes}>
              <Link to="/entrar">Entrar</Link>
              <span aria-hidden="true">·</span>
              <Link to="/cadastro">Criar conta</Link>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
