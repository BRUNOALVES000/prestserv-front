import { api } from "./api";

export async function listarOrcamentos() {
  const response = await api.get("/orcamentos/");
  return response.data;
}

export async function buscarOrcamento(id) {
  const response = await api.get(`/orcamentos/${id}/`);
  return response.data;
}

export async function criarOrcamento(dados) {
  const response = await api.post("/orcamentos/", dados);
  return response.data;
}

export async function atualizarOrcamentoRascunho(id, dados) {
  const response = await api.patch(`/orcamentos/${id}/`, dados);
  return response.data;
}

export async function concluirDefinicaoTecnica(id, dados) {
  const response = await api.post(
    `/orcamentos/${id}/concluir-definicao-tecnica/`,
    dados
  );

  return response.data;
}

export async function listarAvaliadoresElegiveis() {
  const response = await api.get("/orcamentos/avaliadores-elegiveis/");
  return response.data;
}

export async function buscarAvaliacaoTecnica(id) {
  const response = await api.get(
    `/orcamentos/${id}/avaliacao-tecnica/`
  );

  return response.data;
}

export async function concluirAvaliacaoTecnica(id, dados) {
  const response = await api.post(
    `/orcamentos/${id}/concluir-avaliacao-tecnica/`,
    dados
  );

  return response.data;
}

export async function listarReatribuicoesAvaliador(id) {
  const response = await api.get(
    `/orcamentos/${id}/reatribuicoes-avaliador/`
  );

  return response.data;
}

export async function reatribuirAvaliador(id, dados) {
  const response = await api.post(
    `/orcamentos/${id}/reatribuir-avaliador/`,
    dados
  );

  return response.data;
}

export async function concluirPrecificacao(id, dados) {
  const response = await api.post(
    `/orcamentos/${id}/concluir-precificacao/`,
    dados
  );

  return response.data;
}

export async function buscarPdfOrcamento(id) {
  const response = await api.get(
    `/orcamentos/${id}/pdf/`,
    {
      responseType: "blob",
    }
  );

  return response.data;
}

export async function baixarPdfOrcamento(id) {
  const response = await api.get(
    `/orcamentos/${id}/pdf/?download=true`,
    {
      responseType: "blob",
    }
  );

  return response.data;
}

export async function registrarEnvioOrcamento(id, dados) {
  const response = await api.post(
    `/orcamentos/${id}/registrar-envio/`,
    dados
  );

  return response.data;
}

export async function aprovarOrcamento(id) {
  const response = await api.post(
    `/orcamentos/${id}/aprovar/`
  );

  return response.data;
}

export async function reprovarOrcamento(id, dados) {
  const response = await api.post(
    `/orcamentos/${id}/reprovar/`,
    dados
  );

  return response.data;
}

export async function buscarPreviaReativacao(id) {
  const response = await api.get(
    `/orcamentos/${id}/previa-reativacao/`
  );

  return response.data;
}

export async function reativarOrcamento(id, dados) {
  const response = await api.post(
    `/orcamentos/${id}/reativar/`,
    dados
  );

  return response.data;
}

export async function aprovarOrcamentoReprovado(id, dados) {
  const response = await api.post(
    `/orcamentos/${id}/aprovar-reprovado/`,
    dados
  );

  return response.data;
}

export async function buscarHistoricoOrcamento(id) {
  const response = await api.get(
    `/orcamentos/${id}/historico/`
  );

  return response.data;
}