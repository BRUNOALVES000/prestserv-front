import { api } from "./api";

export async function buscarPainelInicio() {
  const response = await api.get("/inicio/");
  return response.data;
}
