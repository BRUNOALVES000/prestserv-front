import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  listarClientes,
  desativarCliente,
  reativarCliente,
} from "../../api/clientes";
import ModalConfirmacao from "../../components/comum/ModalConfirmacao";
import { useAuth } from "../../contexts/AuthContext";
import { PERMISSAO } from "../../constants/permissoes";
import { temPermissao } from "../../utils/permissoes";
import { formatarTelefone, telefoneContemBusca } from "../../utils/formatacao";

/*
 * Selo de ativo ou inativo, o mesmo no cartão e na tabela.
 */
function SeloStatusCliente({ ativo }) {
  const classeCor = ativo
    ? "bg-green-100 text-green-700 border border-green-200"
    : "bg-gray-100 text-gray-700 border border-gray-200";

  return (
    <span
      className={`inline-flex justify-center w-16 px-2 py-1 rounded-lg text-xs ${classeCor}`}
    >
      {ativo ? "Ativo" : "Inativo"}
    </span>
  );
}

/*
 * Ações de cada cliente, as mesmas no cartão e na tabela. Desativar e
 * ativar só aparecem para quem pode editar, e o botão só abre a
 * confirmação.
 */
function AcoesCliente({
  cliente,
  podeEditar,
  estaAtualizando,
  onAlternarStatus,
}) {
  const classeCor = cliente.ativo
    ? "text-red-500 hover:text-red-700 hover:bg-red-100 focus:outline-none focus:bg-red-100"
    : "text-green-500 hover:text-green-700 hover:bg-green-100 focus:outline-none focus:bg-green-100";

  return (
    <div className="flex items-center justify-end xl:justify-center gap-3">
      <Link
        to={`/clientes/${cliente.id}`}
        title="Ver detalhes"
        className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors flex items-center justify-center focus:outline-none focus:bg-blue-100"
      >
        <svg
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="size-6"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
          />
        </svg>
      </Link>

      {podeEditar && (
        <button
          type="button"
          onClick={() => onAlternarStatus(cliente)}
          disabled={estaAtualizando}
          title={cliente.ativo ? "Desativar cliente" : "Ativar cliente"}
          className={`p-2 rounded-full transition-colors flex items-center justify-center ${classeCor} disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {cliente.ativo ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="size-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
              />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="size-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
              />
            </svg>
          )}
        </button>
      )}
    </div>
  );
}

export default function ListaClientes() {
  const { usuario } = useAuth();
  const [clientes, setClientes] = useState([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [sucesso, setSucesso] = useState(null);

  // Guarda quais ids estão sendo atualizados (pra desabilitar botões individualmente)
  const [atualizandoIds, setAtualizandoIds] = useState(() => new Set());

  // Cliente da confirmação de ativar ou desativar (null com o modal fechado)
  const [clienteConfirmacao, setClienteConfirmacao] = useState(null);

  async function carregarClientes() {
    try {
      setErro(null);
      setCarregando(true);
      const dados = await listarClientes();
      setClientes(Array.isArray(dados) ? dados : []);
    } catch (e) {
      console.error("Erro ao buscar clientes:", e);
      setErro("Não foi possível carregar a lista de clientes.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarClientes();
  }, []);

  const clientesFiltrados = useMemo(() => {
    const termoBusca = (busca || "").trim().toLowerCase();
    if (!termoBusca) return clientes;

    return clientes.filter((cliente) => {
      const nome = (cliente?.nome || "").toLowerCase();
      return (
        nome.includes(termoBusca) ||
        telefoneContemBusca(cliente?.telefone, termoBusca)
      );
    });
  }, [clientes, busca]);

  // Chamada pelo modal de confirmação. O erro sobe para o modal, que mostra
  // a mensagem e continua aberto.
  async function alternarStatus(cliente) {
    if (!cliente?.id) return;

    const id = cliente.id;

    setAtualizandoIds((anterior) => {
      const novoSet = new Set(anterior);
      novoSet.add(id);
      return novoSet;
    });

    try {
      setSucesso(null);

      const atualizado = cliente.ativo
        ? await desativarCliente(cliente.id)
        : await reativarCliente(cliente.id);

      setClientes((anterior) =>
        anterior.map((item) =>
          item.id === id
            ? {
                ...item,
                ...(atualizado || {}),
              }
            : item
        )
      );

      setSucesso(
        atualizado?.ativo
          ? "Cliente ativado com sucesso."
          : "Cliente desativado com sucesso."
      );
    } finally {
      setAtualizandoIds((anterior) => {
        const novoSet = new Set(anterior);
        novoSet.delete(id);
        return novoSet;
      });
    }
  }

  const podeCadastrar = temPermissao(usuario, PERMISSAO.CADASTRAR_CLIENTE);
  const podeEditar = temPermissao(usuario, PERMISSAO.EDITAR_CLIENTE);

  // A confirmação desativa o cliente ativo e ativa o inativo.
  const ehDesativacao = Boolean(clienteConfirmacao?.ativo);

  return (
    <div className="space-y-4">
      <ModalConfirmacao
        estaAberto={clienteConfirmacao !== null}
        titulo={ehDesativacao ? "Desativar cliente" : "Ativar cliente"}
        pergunta={`Deseja realmente ${ehDesativacao ? "desativar" : "ativar"} o cliente ${clienteConfirmacao?.nome}?`}
        textoBotao={ehDesativacao ? "Desativar" : "Ativar"}
        textoBotaoEnviando={ehDesativacao ? "Desativando..." : "Ativando..."}
        cor={ehDesativacao ? "vermelho" : "verde"}
        mensagemErroPadrao="Não foi possível alterar o status do cliente."
        onFechar={() => setClienteConfirmacao(null)}
        onConfirmar={() => alternarStatus(clienteConfirmacao)}
      />

      {/* Título */}
      <h1 className="text-2xl font-bold mb-2">Clientes</h1>

      <div className="flex items-center w-full gap-2">
        {/* Barra de busca */}
        <div className="relative w-full md:max-w-md">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="ml-2 absolute left-1 top-1/2 -translate-y-1/2 size-5 text-blue-400 pointer-events-none"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
            />
          </svg>

          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome ou telefone..."
            aria-label="Buscar por nome ou telefone"
            className="w-full border border-blue-600 rounded-full pl-8 pr-4 py-2 text-sm transition-all focus:outline-none focus:ring-1 focus:border-blue-500 focus:ring-blue-500"
          />
        </div>

        {podeCadastrar && (
          <Link
            to="/clientes/novo"
            title="Novo cliente"
            className="flex shrink-0 items-center justify-center w-10 h-10 bg-green-600 text-white rounded-full hover:bg-green-700 shadow-md hover:shadow-lg transition-all focus:outline-none focus:bg-green-700 focus:ring-1 focus:ring-green-500 ml-auto"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="size-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
          </Link>
        )}
      </div>

      {erro && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md shadow-sm text-sm font-bold text-red-800 flex justify-between">
          <span>{erro}</span>

          <button
            type="button"
            onClick={() => setErro(null)}
            className="text-red-700 hover:text-red-900"
            title="Fechar mensagem"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
          </button>
        </div>
      )}

      {sucesso && (
        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-md shadow-sm text-sm font-bold text-green-800 flex justify-between">
          <span>{sucesso}</span>

          <button
            type="button"
            onClick={() => setSucesso(null)}
            className="text-green-700 hover:text-green-900 shrink-0"
            title="Fechar mensagem"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
          </button>
        </div>
      )}

      {carregando ? (
        <p className="flex items-center justify-center mt-8 text-gray-500 text-sm font-bold">Carregando clientes...</p>
      ) : clientesFiltrados.length === 0 ? (
        <div className="text-sm text-gray-600">
          Nenhum cliente encontrado.
        </div>
      ) : (
        <div className="hidden xl:block overflow-x-auto w-full border border-gray-300 bg-white rounded-lg shadow-xl">
          <table className="w-full text-sm text-left border-collapse table-fixed">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Nome</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap w-1/4">Telefone</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-24">Status</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-40">Ações</th>
              </tr>
            </thead>
            <tbody>
              {clientesFiltrados.map((cliente) => {
                const estaAtualizando = atualizandoIds.has(cliente.id);

                return (
                  <tr key={cliente.id} className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium truncate max-w-0" title={cliente.nome}>
                      {cliente.nome}
                    </td>
                    <td className="px-4 py-3 truncate max-w-0" title={formatarTelefone(cliente.telefone)}>
                      {formatarTelefone(cliente.telefone)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <SeloStatusCliente ativo={cliente.ativo} />
                    </td>

                    <td className="px-4 py-3">
                      <AcoesCliente
                        cliente={cliente}
                        podeEditar={podeEditar}
                        estaAtualizando={estaAtualizando}
                        onAlternarStatus={setClienteConfirmacao}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/*
       * Abaixo de 1280 px, os clientes aparecem em cartões no lugar da
       * tabela, como na lista das ordens de serviço.
       */}
      {!carregando && clientesFiltrados.length > 0 && (
        <ul className="space-y-3 xl:hidden">
          {clientesFiltrados.map((cliente) => (
            <li
              key={cliente.id}
              className="border border-gray-300 bg-white rounded-lg shadow-sm p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 text-sm text-gray-900 font-medium break-words">
                  {cliente.nome}
                </p>

                <SeloStatusCliente ativo={cliente.ativo} />
              </div>

              <p className="mt-1 text-sm text-gray-500">
                Telefone: {formatarTelefone(cliente.telefone)}
              </p>

              <div className="mt-3">
                <AcoesCliente
                  cliente={cliente}
                  podeEditar={podeEditar}
                  estaAtualizando={atualizandoIds.has(cliente.id)}
                  onAlternarStatus={setClienteConfirmacao}
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      {!carregando && (
        <p className="text-xs text-gray-500">
          Total: {clientesFiltrados.length} cliente(s)
        </p>
      )}
    </div>
  );
}