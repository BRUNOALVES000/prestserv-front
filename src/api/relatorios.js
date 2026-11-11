import { api } from "./api";

export async function buscarRelatorioOrcamentos(parametros) {
  const response = await api.get("/relatorios/orcamentos/", {
    params: parametros,
  });
  return response.data;
}

export async function buscarRelatorioOrdensServico(parametros) {
  const response = await api.get("/relatorios/ordens-servico/", {
    params: parametros,
  });
  return response.data;
}

export async function buscarRelatorioServicos(parametros) {
  const response = await api.get("/relatorios/servicos/", {
    params: parametros,
  });
  return response.data;
}

export async function buscarPdfRelatorio(caminho, parametros, baixar = false) {
  const response = await api.get(`/relatorios/${caminho}/pdf/`, {
    params: baixar ? { ...parametros, download: "1" } : parametros,
    responseType: "blob",
  });

  return response.data;
}
