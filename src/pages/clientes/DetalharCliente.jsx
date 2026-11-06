import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  buscarCliente,
  desativarCliente,
  reativarCliente,
} from "../../api/clientes";
import { useAuth } from "../../contexts/AuthContext";
import { PERMISSAO } from "../../constants/permissoes";
import { temPermissao } from "../../utils/permissoes";
import {
  formatarCep,
  formatarDocumento,
  formatarTelefone,
} from "../../utils/formatacao";

function formatarData(dataIso) {
  if (!dataIso) return "-";
  try {
    return new Intl.DateTimeFormat('pt-BR').format(new Date(dataIso));
  } catch {
    return dataIso;
  }
}

export default function DetalharCliente() {
  const { id } = useParams();
  const { usuario } = useAuth();

  const [cliente, setCliente] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erroCarregamento, setErroCarregamento] = useState(null);
  const [erroAcao, setErroAcao] = useState(null);
  const [sucessoAcao, setSucessoAcao] = useState(null);
  const [atualizandoStatus, setAtualizandoStatus] = useState(false);

  useEffect(() => {
    let montado = true;

    async function carregar() {
      if (!id) {
        setErroCarregamento("ID inválido ou não fornecido.");
        setCarregando(false);
        return;
      }

      try {
        setErroCarregamento(null);
        setCarregando(true);
        const dados = await buscarCliente(id);
        if (montado) setCliente(dados);
      } catch (e) {
        console.error("Erro ao buscar cliente:", e);
        if (montado) setErroCarregamento("Não foi possível carregar os dados do cliente.");
      } finally {
        if (montado) setCarregando(false);
      }
    }

    carregar();

    return () => {
      montado = false;
    };
  }, [id]);

  async function alternarStatus() {
    if (!cliente?.id) return;

    try {
      setErroAcao(null);
      setSucessoAcao(null);
      setAtualizandoStatus(true);

      const atualizado = cliente.ativo
        ? await desativarCliente(cliente.id)
        : await reativarCliente(cliente.id);

      setCliente((anterior) => ({
        ...anterior,
        ...(atualizado || {}),
      }));

      setSucessoAcao(
        atualizado?.ativo
          ? "Cliente ativado com sucesso."
          : "Cliente desativado com sucesso."
      );
    } catch (e) {
      console.error("Erro ao alterar status do cliente:", e);
      setErroAcao("Não foi possível alterar o status do cliente.");
    } finally {
      setAtualizandoStatus(false);
    }
  }

  if (carregando) {
    return (
      <div className="max-w-4xl mx-auto p-8 bg-gray-50 border border-gray-300 shadow-xl rounded-lg mt-6 text-center">
        <p className="text-gray-500 text-sm font-bold">Carregando cliente...</p>
      </div>
    );
  }

  if (erroCarregamento || !cliente) {
    const mensagem = erroCarregamento || "Cliente não encontrado.";
    return (
      <div className="max-w-4xl mx-auto p-4 bg-gray-50 border border-gray-300 shadow-xl rounded-lg mt-6">
        <div className="flex gap-3">
          <Link
            to="/clientes"
            title="Voltar à lista"
            className="inline-flex p-2 mt-2 text-gray-500 bg-gray-100 hover:text-gray-800 hover:bg-gray-200 rounded-full transition-colors focus:bg-gray-200 justify-center items-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.0} stroke="currentColor" className="size-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
            </svg>
          </Link>
        </div>
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md shadow-sm mt-2 mb-6">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6 text-red-600 mt-0.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="mt-1 text-sm font-bold text-red-800">{mensagem}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const podeEditar = temPermissao(usuario, PERMISSAO.EDITAR_CLIENTE);

  return(
    <div className="max-w-4xl mx-auto bg-white border border-gray-300 shadow-xl rounded-lg mt-6 overflow-hidden">

      <div className="p-6 border-b border-gray-300 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gray-50">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{cliente.nome}</h1>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-sm font-medium text-gray-500">ID: {cliente.id}</span>
            <span className={`inline-flex justify-center w-16 px-2 py-0.5 text-xs font-semibold rounded-lg border ${
              cliente.ativo
                ? "bg-green-100 text-green-700 border-green-200"
                : "bg-gray-200 text-gray-700 border-gray-300"
            }`}>
              {cliente.ativo? "Ativo" : "Inativo"}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 md:gap-3">
          <Link
            to="/clientes"
            title="Voltar à lista"
            className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-200 rounded-full transition-colors outline-none focus:bg-gray-200 flex justify-center items-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
            </svg>
          </Link>

          {podeEditar && (
            <>
              <div className="w-px h-8 bg-gray-300 mx-1"></div>

              <button
                type="button"
                onClick={() => {
                  const acao = cliente.ativo ? "desativar" : "ativar";
                  if (window.confirm(`Deseja realmente ${acao} o cliente ${cliente.nome}?`)) {
                      alternarStatus();
                    }
                }}
                disabled={atualizandoStatus}
                title={cliente.ativo ? "Desativar cliente" : "Ativar cliente"}
                className={`p-2 rounded-full transition-colors flex items-center justify-center
              ${cliente.ativo
                ? "text-red-500 hover:text-red-700 hover:bg-red-100 focus:bg-red-100 focus:outline-none"
                : "text-green-500 hover:text-green-700 hover:bg-green-100 focus:bg-green-100 focus:outline-none"
              }
              disabled:opacity-50 disabled:cursor-not-allowed
            `}
              >
                {cliente.ativo ? (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                  </svg>
                )}
              </button>

              <Link
                to={`/clientes/${cliente.id}/editar`}
                title="Editar cliente"
                className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-full transition-colors focus:bg-blue-100 focus:outline-none flex justify-center items-center"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                </svg>
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="p-6 space-y-8">
        {erroAcao && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md shadow-sm text-sm font-bold text-red-800 flex justify-between">
            <span>{erroAcao}</span>

            <button
              type="button"
              onClick={() => setErroAcao(null)}
              className="text-red-700 hover:text-red-900"
              title="Fechar mensagem"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
            </button>
          </div>
        )}

        {sucessoAcao && (
          <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-md shadow-sm text-sm font-bold text-green-800 flex justify-between">
            <span>{sucessoAcao}</span>

            <button
              type="button"
              onClick={() => setSucessoAcao(null)}
              className="text-green-700 hover:text-green-900 shrink-0"
              title="Fechar mensagem"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
            </button>
          </div>
        )}

        <section>
          <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">Dados pessoais</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
            <div>
              <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Documento</span>
              <span className="text-gray-900 font-medium">{formatarDocumento(cliente.documento)}</span>
            </div>

            <div>
              <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Telefone</span>
              <span className="text-gray-900 font-medium">{formatarTelefone(cliente.telefone)}</span>
            </div>

            <div>
              <span className="block text-xs font-medium text-gray-500 uppercase mb-1">E-mail</span>
              <span className="text-gray-900 font-medium break-all">{cliente.email || "-"}</span>
            </div>

            <div>
              <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Data de cadastro</span>
              <span className="text-gray-900 font-medium">{formatarData(cliente.data_cadastro)}</span>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">Endereços</h2>

          {!cliente.enderecos?.length ? (
            <p className="text-sm text-gray-500 italic">Nenhum endereço encontrado.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cliente.enderecos.map((end) => (
                <div key={end.id} className="border border-gray-400 rounded-lg p-4 bg-gray-50 relative shadow-sm shadow-gray-100">

                  <div className="absolute top-4 right-4 text-[10px] font-bold text-gray-500 bg-white border border-gray-200 px-2 py-0.5 rounded-full shadow-sm">
                    {end.tipo === "COM" ? "COMERCIAL" : "RESIDENCIAL"}
                  </div>

                  <div className="text-sm space-y-1 mt-1 break-words">
                    <p className="font-medium text-gray-800 pr-24">
                      {end.logradouro}, {end.numero}
                    </p>
                    <p className="text-gray-500 text-xs">Complemento: {end.complemento || "-"}</p>
                    <p className="text-gray-600">
                      {end.bairro} - {end.cidade}/{end.estado}
                    </p>
                    <p className="text-gray-500 text-xs font-mono mt-2">
                      CEP: {formatarCep(end.cep)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}