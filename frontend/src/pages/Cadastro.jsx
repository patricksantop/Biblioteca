import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import * as apiAuth from "../api/auth";
import Aviso from "../components/Aviso";
import Botao from "../components/Botao";
import Campo from "../components/Campo";
import { useAutenticacao } from "../contexto/Autenticacao";
import estilos from "./Formulario.module.css";

export default function Cadastro() {
  const { entrar } = useAutenticacao();
  const navegar = useNavigate();
  const [dados, setDados] = useState({ nome: "", email: "", senha: "", confirmacao: "" });
  const [erro, setErro] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const alterar = (campo) => (evento) => {
    const valor = evento.target.value;
    setDados((atual) => ({ ...atual, [campo]: valor }));
  };

  const enviar = async (evento) => {
    evento.preventDefault();
    if (dados.senha !== dados.confirmacao) {
      setErro("As senhas não conferem.");
      return;
    }
    setEnviando(true);
    setErro(null);
    try {
      await apiAuth.registrar({ nome: dados.nome.trim(), email: dados.email.trim(), senha: dados.senha });
      await entrar(dados.email.trim(), dados.senha);
      navegar("/", { replace: true });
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
          <h1 className={estilos.titulo}>Criar conta</h1>
          <p className={estilos.subtitulo}>Toda conta nova começa com o perfil de leitor.</p>
        </div>
        <Campo rotulo="Nome" required minLength={2} maxLength={150} value={dados.nome} onChange={alterar("nome")} />
        <Campo rotulo="E-mail" type="email" required maxLength={150} value={dados.email} onChange={alterar("email")} />
        <Campo
          rotulo="Senha"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          ajuda="Pelo menos 8 caracteres."
          value={dados.senha}
          onChange={alterar("senha")}
        />
        <Campo
          rotulo="Confirme a senha"
          type="password"
          autoComplete="new-password"
          required
          value={dados.confirmacao}
          onChange={alterar("confirmacao")}
        />
        <Aviso tom="erro">{erro}</Aviso>
        <Botao type="submit" disabled={enviando}>
          {enviando ? "Criando…" : "Criar conta"}
        </Botao>
        <p className={estilos.rodape}>
          Já tem conta? <Link to="/entrar">Entrar</Link>
        </p>
      </form>
    </div>
  );
}
