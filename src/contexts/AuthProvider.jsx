import { useState, useEffect, useMemo, useCallback } from "react";
import {
  login as apiLogin,
  logout as apiLogout,
  obterUsuario,
  estaAutenticado,
} from "../api/auth";
import { AuthContext } from "./AuthContext";

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [autenticado, setAutenticado] = useState(false);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const inicializarAutenticacao = () => {
      const logado = estaAutenticado();
      const dadosUsuario = obterUsuario();

      if (logado && dadosUsuario) {
        setAutenticado(true);
        setUsuario(dadosUsuario);
      }
      setCarregando(false);
    };

    inicializarAutenticacao();
  }, []);

  const realizarLogin = useCallback(async (username, password) => {
    const resposta = await apiLogin(username, password);
    setUsuario(resposta.usuario);
    setAutenticado(true);
  }, []);

  const realizarLogout = useCallback(() => {
    apiLogout();
    setUsuario(null);
    setAutenticado(false);
  }, []);

  const pacoteDeDados = useMemo(() => {
    return { usuario, autenticado, carregando, realizarLogin, realizarLogout };
  }, [usuario, autenticado, carregando, realizarLogin, realizarLogout]);

  return (
    <AuthContext.Provider value={pacoteDeDados}>
      {children}
    </AuthContext.Provider>
  );
};
