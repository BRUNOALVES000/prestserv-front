import { api } from "./api";

export const login = async (username, password) => {
  const response = await api.post("/autenticacao/token/", {
    username,
    password,
  });

  const { access, refresh, usuario } = response.data;

  localStorage.setItem("accessToken", access);
  localStorage.setItem("refreshToken", refresh);
  localStorage.setItem("usuario", JSON.stringify(usuario));

  return response.data;
};

export const redefinirSenhaPendente = async (dados) => {
  const response = await api.post(
    "/autenticacao/redefinir-senha-pendente/",
    dados
  );

  return response.data;
}

export const logout = () => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("usuario");

  window.location.replace("/login");
};

export const estaAutenticado = () => {
  return !!localStorage.getItem("accessToken");
};

export const obterUsuario = () => {
  const usuarioInfo = localStorage.getItem("usuario");
  return usuarioInfo ? JSON.parse(usuarioInfo) : null;
};