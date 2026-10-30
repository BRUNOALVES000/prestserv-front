import { api } from "./api";

export async function listarColaboradores() {
  const response = await api.get("/colaboradores/");
  return response.data;
}

export async function buscarColaborador(id) {
  const response = await api.get(`/colaboradores/${id}/`);
  return response.data;
}

export async function buscarMeuPerfil() {
  const response = await api.get("/colaboradores/me/");
  return response.data;
}

export async function criarColaborador(dados) {
  const response = await api.post("/colaboradores/", dados);
  return response.data;
}

export async function atualizarColaboradorParcial(id, dados) {
  const response = await api.patch(`/colaboradores/${id}/`, dados);
  return response.data;
}

export async function desativarColaborador(id) {
  const response = await api.patch(`/colaboradores/${id}/`, { ativo: false });
  return response.data;
}

export async function reativarColaborador(id) {
  const response = await api.patch(`/colaboradores/${id}/`, { ativo: true });
  return response.data;
}

export async function reenviarCredenciaisColaborador(id) {
  const response = await api.post(`/colaboradores/${id}/reenviar-credenciais/`);
  return response.data;
}