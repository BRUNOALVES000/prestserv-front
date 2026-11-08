import { api } from "./api";

export async function buscarRelatorioOrcamentos(parametros) {
  const response = await api.get("/relatorios/orcamentos/", {
    params: parametros,
  });
  return response.data;
}
