import { 
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback
} from "react";
import {
  login as apiLogin,
  logout as apiLogout,
  obterUsuario,
  estaAutenticado
} from "../api/auth";

const AuthContext = createContext(null);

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
    try {
      const resposta = await apiLogin(username, password);
      setUsuario(resposta.usuario);
      setAutenticado(true);
    } catch (erro) {
      throw erro;
    }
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

export const useAuth = () => {
  const contexto = useContext(AuthContext);

  if (!contexto) {
    throw new Error("Atenção: useAuth deve ser usado dentro de um AuthProvider!");
  }

  return contexto;
};