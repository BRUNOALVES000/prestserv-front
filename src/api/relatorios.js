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
