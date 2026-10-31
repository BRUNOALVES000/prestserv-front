import { createContext, useContext } from "react";

export const AuthContext = createContext(null);

export const useAuth = () => {
  const contexto = useContext(AuthContext);

  if (!contexto) {
    throw new Error("Atenção: useAuth deve ser usado dentro de um AuthProvider!");
  }

  return contexto;
};