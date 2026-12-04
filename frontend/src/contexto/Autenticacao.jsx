import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apagarToken, guardarToken, lerToken } from "../api/cliente";
import * as auth from "../api/auth";
import * as usuarios from "../api/usuarios";

const ContextoAutenticacao = createContext(null);

// Mesma hierarquia do backend (dependencias.py).
const NIVEL_PERFIL = { leitor: 1, admin: 2, superadmin: 3 };

export function ProvedorAutenticacao({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(Boolean(lerToken()));

  const recarregar = useCallback(async () => {
    if (!lerToken()) {
      setUsuario(null);
      setCarregando(false);
      return;
    }
    try {
      setUsuario(await usuarios.eu());
    } catch {
      apagarToken();
      setUsuario(null);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    recarregar();
  }, [recarregar]);

  const entrar = async (email, senha) => {
    const { access_token } = await auth.entrar(email, senha);
    guardarToken(access_token);
    await recarregar();
  };

  const sair = () => {
    apagarToken();
    setUsuario(null);
  };

  const temPerfil = (perfilMinimo) =>
    Boolean(usuario) && NIVEL_PERFIL[usuario.perfil] >= NIVEL_PERFIL[perfilMinimo];

  return (
    <ContextoAutenticacao.Provider value={{ usuario, carregando, entrar, sair, temPerfil, recarregar }}>
      {children}
    </ContextoAutenticacao.Provider>
  );
}

export const useAutenticacao = () => useContext(ContextoAutenticacao);
