import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Aviso from "../components/Aviso";
import Botao from "../components/Botao";
import Campo from "../components/Campo";
import { useAutenticacao } from "../contexto/Autenticacao";
import estilos from "./Formulario.module.css";

export default function Entrar() {
  const { entrar } = useAutenticacao();
  const navegar = useNavigate();
  const local = useLocation();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const enviar = async (evento) => {
    evento.preventDefault();
    setEnviando(true);
    setErro(null);
    try {
      await entrar(email.trim(), senha);
      navegar(local.state?.voltarPara ?? "/", { replace: true });
    } catch (falha) {
      setErro(falha.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className={estilos.pagina}>
      <form className={estilos.cartao} onSubmit={enviar}>
        <div className={estilos.cabecalho}>
          <h1 className={estilos.titulo}>Entrar</h1>
          <p className={estilos.subtitulo}>Acesse para pegar livros emprestados.</p>
        </div>
        <Campo rotulo="E-mail" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Campo
          rotulo="Senha"
          type="password"
          autoComplete="current-password"
          required
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
        />
        <Aviso tom="erro">{erro}</Aviso>
        <Botao type="submit" disabled={enviando}>
          {enviando ? "Entrando…" : "Entrar"}
        </Botao>
        <p className={estilos.rodape}>
          Ainda não tem conta? <Link to="/cadastro">Criar conta</Link>
        </p>
      </form>
    </div>
  );
}
