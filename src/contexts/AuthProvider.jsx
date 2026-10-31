import { useState, useEffect, useMemo, useCallback } from "react";
import {
  login as apiLogin,
  logout as apiLogout,
  obterUsuario,
  salvarUsuario,
  estaAutenticado,
} from "../api/auth";
import { buscarMeuPerfil } from "../api/colaboradores";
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

    if (!estaAutenticado() || !obterUsuario()) {
      return;
    }

    /*
     * O usuário guardado é o do último login. O meu perfil traz os dados e
     * as permissões atuais; se a busca falhar, fica o guardado, e o 401
     * segue a renovação do token.
     */
    let ativo = true;

    buscarMeuPerfil()
      .then((dados) => {
        if (ativo) {
          setUsuario(salvarUsuario(dados));
        }
      })
      .catch((error) => {
        console.error("Erro ao recarregar o usuário logado:", error);
      });

    return () => {
      ativo = false;
    };
  }, []);

  /*
   * As abas do navegador dividem o mesmo armazenamento. Quando outra aba
   * entra ou sai, esta passa a mostrar o mesmo usuário ou volta ao login.
   */
  useEffect(() => {
    function acompanharOutraAba(evento) {
      if (evento.key !== "usuario") {
        return;
      }

      const dadosUsuario = obterUsuario();

      setUsuario(dadosUsuario);
      setAutenticado(estaAutenticado() && dadosUsuario !== null);
    }

    window.addEventListener("storage", acompanharOutraAba);

    return () => {
      window.removeEventListener("storage", acompanharOutraAba);
    };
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
