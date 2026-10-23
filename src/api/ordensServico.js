import { api } from "./api";

export async function listarOrdensServico() {
  const response = await api.get("/ordens-servico/");
  return response.data;
}

export async function buscarOrdemServico(id) {
  const response = await api.get(`/ordens-servico/${id}/`);
  return response.data;
}

export async function buscarHistoricoOrdemServico(id) {
  const response = await api.get(`/ordens-servico/${id}/historico/`);
  return response.data;
}

export async function listarTecnicosElegiveis() {
  const response = await api.get("/ordens-servico/tecnicos-elegiveis/");
  return response.data;
}

export async function definirOrdemServico(id, dados) {
  const response = await api.post(`/ordens-servico/${id}/definir/`, dados);
  return response.data;
}

export async function redefinirOrdemServico(id, dados) {
  const response = await api.post(`/ordens-servico/${id}/redefinir/`, dados);
  return response.data;
}

export async function iniciarOrdemServico(id) {
  const response = await api.post(`/ordens-servico/${id}/iniciar/`);
  return response.data;
}

export async function pausarOrdemServico(id, dados) {
  const response = await api.post(`/ordens-servico/${id}/pausar/`, dados);
  return response.data;
}

export async function continuarOrdemServico(id) {
  const response = await api.post(`/ordens-servico/${id}/continuar/`);
  return response.data;
}

export async function buscarConclusaoOrdemServico(id) {
  const response = await api.get(`/ordens-servico/${id}/conclusao/`);
  return response.data;
}

export async function salvarConclusaoOrdemServico(id, dados) {
  const response = await api.patch(`/ordens-servico/${id}/conclusao/`, dados);
  return response.data;
}

export async function concluirOrdemServico(id) {
  const response = await api.post(`/ordens-servico/${id}/concluir/`);
  return response.data;
}

export async function cancelarOrdemServico(id, dados) {
  const response = await api.post(`/ordens-servico/${id}/cancelar/`, dados);
  return response.data;
}
