import { api } from "./api";

export async function listarServicos() {
  const response = await api.get("/servicos/");
  return response.data;
}

export async function buscarServico(id) {
  const response = await api.get(`/servicos/${id}/`);
  return response.data;
}

export async function criarServico(dados) {
  const response = await api.post("/servicos/", dados);
  return response.data;
}

export async function atualizarServicoParcial(id, dados) {
  const response = await api.patch(`/servicos/${id}/`, dados);
  return response.data;
}

export async function desativarServico(id) {
  const response = await api.patch(`/servicos/${id}/`, { ativo: false });
  return response.data;
}

export async function reativarServico(id) {
  const response = await api.patch(`/servicos/${id}/`, { ativo: true });
  return response.data;
}