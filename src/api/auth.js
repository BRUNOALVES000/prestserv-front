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

/*
 * Guarda o usuário logado com os mesmos campos do login. O meu perfil traz
 * também o colaborador, com o CPF e o endereço, que não ficam guardados no
 * navegador.
 */
export const salvarUsuario = (dados) => {
  const usuario = {
    id: dados.id,
    nome: dados.nome,
    email: dados.email,
    colaborador_id: dados.colaborador_id,
    colaborador_cargo: dados.colaborador_cargo,
    permissoes: dados.permissoes,
  };

  localStorage.setItem("usuario", JSON.stringify(usuario));

  return usuario;
};

export const obterUsuario = () => {
  const usuarioInfo = localStorage.getItem("usuario");
  return usuarioInfo ? JSON.parse(usuarioInfo) : null;
};