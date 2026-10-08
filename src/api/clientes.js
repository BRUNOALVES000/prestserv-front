import { api } from "./api";

export async function listarClientes() {
  const response = await api.get("/clientes/");
  return response.data;
}

export async function buscarCliente(id) {
  const response = await api.get(`/clientes/${id}/`);
  return response.data;
}

export async function criarCliente(dados) {
  const response = await api.post("/clientes/", dados);
  return response.data;
}

//export async function atualizarCliente(id, dados) {
//    const response = await api.put(`/clientes/${id}/`, dados);
//    return response.data;
//}

export async function atualizarClienteParcial(id, dados) {
  const response = await api.patch(`/clientes/${id}/`, dados);
  return response.data;
}

export async function desativarCliente(id) {
  const response = await api.patch(`/clientes/${id}/`, { ativo: false });
  return response.data;
}

export async function reativarCliente(id) {
  const response = await api.patch(`/clientes/${id}/`, { ativo: true });
  return response.data;
}