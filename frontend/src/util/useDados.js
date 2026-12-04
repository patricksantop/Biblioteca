import { useCallback, useEffect, useState } from "react";

/**
 * Carrega dados de uma função assíncrona e refaz quando `dependencias` mudam.
 * Ignora respostas que chegam depois de uma nova chamada (evita resultado fora de ordem).
 */
export default function useDados(carregar, dependencias) {
  const [estado, setEstado] = useState({ dados: null, erro: null, carregando: true });
  const [versao, setVersao] = useState(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const funcao = useCallback(carregar, dependencias);

  useEffect(() => {
    let atual = true;
    setEstado((anterior) => ({ ...anterior, erro: null, carregando: true }));
    funcao()
      .then((dados) => atual && setEstado({ dados, erro: null, carregando: false }))
      .catch((erro) => atual && setEstado({ dados: null, erro: erro.message, carregando: false }));
    return () => {
      atual = false;
    };
  }, [funcao, versao]);

  const recarregar = useCallback(() => setVersao((v) => v + 1), []);
  return { ...estado, recarregar };
}
