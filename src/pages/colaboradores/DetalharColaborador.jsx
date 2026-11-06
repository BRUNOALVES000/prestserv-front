import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  buscarColaborador,
  desativarColaborador,
  reativarColaborador,
  reenviarCredenciaisColaborador,
} from "../../api/colaboradores";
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
    return new Intl.DateTimeFormat("pt-BR").format(new Date(dataIso));
  } catch {
    return dataIso;
  }
}

function formatarCargo(cargo, acessoSistema) {
  if (!acessoSistema) {
    return cargo || "";
  }

  switch (cargo) {
    case "ATENDENTE":
      return "Atendente";

    case "GESTOR":
      return "Gestor";

    case "TECNICO":
      return "Técnico";

    default:
      return cargo || "";
  }
}

export default function DetalharColaborador() {
  const { id } = useParams();
  const { usuario } = useAuth();

  const [colaborador, setColaborador] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erroCarregamento, setErroCarregamento] = useState(null);
  const [erroAcao, setErroAcao] = useState(null);
  const [sucessoAcao, setSucessoAcao] = useState(null);

  const [atualizandoStatus, setAtualizandoStatus] = useState(false);
  const [reenviandoCredenciais, setReenviandoCredenciais] = useState(false);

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
        const dados = await buscarColaborador(id);
        if (montado) setColaborador(dados);
      } catch (e) {
        console.error("Erro ao buscar colaborador:", e);
        if (montado) setErroCarregamento("Não foi possível carregar os dados do colaborador.");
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
    if (!colaborador?.id) return;

    try {
      setErroAcao(null);
      setSucessoAcao(null);
      setAtualizandoStatus(true);

      const atualizado = colaborador.ativo
        ? await desativarColaborador(colaborador.id)
        : await reativarColaborador(colaborador.id);

      setColaborador((anterior) => ({
        ...anterior,
        ...(atualizado || {}),
      }));

      setSucessoAcao(
        atualizado?.ativo
          ? "Colaborador ativado com sucesso."
          : "Colaborador desativado com sucesso."
      );
    } catch (e) {
      console.error("Erro ao alterar status do colaborador:", e);
      setErroAcao("Não foi possível alterar o status do colaborador.");
    } finally {
      setAtualizandoStatus(false);
    }
  }

  async function reenviarCredenciais() {
    if (!colaborador?.id) return;

    try {
      setErroAcao(null);
      setSucessoAcao(null);
      setReenviandoCredenciais(true);

      const resposta = await reenviarCredenciaisColaborador(colaborador.id);

      setColaborador((anterior) => ({
        ...anterior,
        alterar_senha_pendente: true,
      }));

      setSucessoAcao(resposta?.detail || "Credenciais redefinidas e reenviadas com sucesso.");
    } catch (e) {
      console.error("Erro ao reenviar credenciais:", e);

      const detalhe = e.response?.data?.detail;

      setErroAcao(
        Array.isArray(detalhe)
          ? detalhe[0]
          : detalhe || "Não foi possível reenviar as credenciais."
      );
    } finally {
      setReenviandoCredenciais(false);
    }
  }

  if (carregando) {
    return (
      <div className="max-w-4xl mx-auto p-8 bg-gray-50 border border-gray-300 shadow-xl rounded-lg mt-6 text-center">
        <p className="text-gray-500 text-sm font-bold">Carregando colaborador...</p>
      </div>
    );
  }

  if (erroCarregamento || !colaborador) {
    const mensagem = erroCarregamento || "Colaborador não encontrado.";
    return (
      <div className="max-w-4xl mx-auto p-4 bg-gray-50 border border-gray-300 shadow-xl rounded-lg mt-6">
        <div className="flex gap-3">
          <Link
            to="/colaboradores"
            title="Voltar à lista"
            className="inline-flex p-2 mt-2 text-gray-500 bg-gray-100 hover:text-gray-800 hover:bg-gray-200 rounded-full transition-colors focus:bg-gray-200 justify-center items-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.0} stroke="currentColor" className="size-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
            </svg>
          </Link>
        </div>
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md shadow-sm mt-4 mb-6">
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

  const podeEditar = temPermissao(usuario, PERMISSAO.EDITAR_COLABORADOR);

  return(
    <div className="max-w-4xl mx-auto bg-white border border-gray-300 shadow-xl rounded-lg mt-6 overflow-hidden">

      <div className="p-6 border-b border-gray-300 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gray-50">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{colaborador.nome}</h1>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-sm font-medium text-gray-500">ID: {colaborador.id}</span>
            <span className={`inline-flex justify-center w-16 px-2 py-0.5 text-xs font-semibold rounded-lg border ${
              colaborador.ativo
                ? "bg-green-100 text-green-700 border-green-200"
                : "bg-gray-200 text-gray-700 border-gray-300"
            }`}>
              {colaborador.ativo ? "Ativo" : "Inativo"}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 md:gap-3">
          <Link
            to="/colaboradores"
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

              {colaborador.acesso_sistema && colaborador.usuario && (
                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        `Deseja reenviar as credenciais de acesso para ${colaborador.nome}?`
                      )
                    ) {
                      reenviarCredenciais();
                    }
                  }}
                  disabled={reenviandoCredenciais}
                  title="Reenviar credenciais"
                  className="p-2 text-amber-600 hover:text-amber-800 hover:bg-amber-100 rounded-full transition-colors focus:bg-amber-100 focus:outline-none flex justify-center items-center disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
                  </svg>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  const acao = colaborador.ativo ? "desativar" : "ativar";
                  if (window.confirm(`Deseja realmente ${acao} o colaborador ${colaborador.nome}?`)) {
                      alternarStatus();
                  }
                }}
                disabled={atualizandoStatus}
                title={colaborador.ativo ? "Desativar colaborador" : "Ativar colaborador"}
                className={`p-2 rounded-full transition-colors flex items-center justify-center
              ${colaborador.ativo
                ? "text-red-500 hover:text-red-700 hover:bg-red-100 focus:bg-red-100 focus:outline-none"
                : "text-green-500 hover:text-green-700 hover:bg-green-100 focus:bg-green-100 focus:outline-none"
              }
              disabled:opacity-50 disabled:cursor-not-allowed
            `}
              >
                {colaborador.ativo ? (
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
                to={`/colaboradores/${colaborador.id}/editar`}
                title="Editar colaborador"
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
              <span className="block text-xs font-medium text-gray-500 uppercase mb-1">CPF</span>
              <span className="text-gray-900 font-medium">{formatarDocumento(colaborador.documento)}</span>
            </div>

            <div>
              <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Telefone</span>
              <span className="text-gray-900 font-medium">{formatarTelefone(colaborador.telefone)}</span>
            </div>

            <div>
              <span className="block text-xs font-medium text-gray-500 uppercase mb-1">E-mail</span>
              <span className="text-gray-900 font-medium break-all">{colaborador.email || "-"}</span>
            </div>

            <div>
              <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Cargo</span>
              <span className="text-gray-900 font-medium">{formatarCargo(colaborador.cargo, colaborador.acesso_sistema)}</span>
            </div>

            <div>
              <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Data de cadastro</span>
              <span className="text-gray-900 font-medium">{formatarData(colaborador.data_cadastro)}</span>
            </div>

            <div>
              <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Acesso ao sistema</span>
              <span className="text-gray-900 font-medium">{colaborador.acesso_sistema ? "Sim" : "Não"}</span>
            </div>
          </div>
{/*
          <div className="mt-5">
            {colaborador.acesso_sistema && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
                <div>
                  <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Usuário de acesso</span>
                  <span className="text-gray-900 font-medium">{colaborador.username_acesso || "-"}</span>
                </div>

                <div>
                  <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Alteração de senha pendente</span>
                  <span className="text-gray-900 font-medium">{colaborador.alterar_senha_pendente ? "Sim" : "Não"}</span>
                </div>
              </div>
            )}
          </div>
*/}
        </section>

        <section>
          <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">Endereço</h2>

          {!colaborador.endereco ? (
            <p className="text-sm text-gray-500 italic">Nenhum endereço encontrado.</p>
          ) : (
            <div className="w-full max-w-96 border border-gray-400 rounded-lg p-4 bg-gray-50 shadow-sm shadow-blue-100">

              <div className="text-sm space-y-1 mt-1 break-words">
                <p className="font-medium text-gray-800">
                  {colaborador.endereco.logradouro}, {colaborador.endereco.numero}
                </p>
                <p className="text-gray-500 text-xs">Complemento: {colaborador.endereco.complemento || "-"}</p>
                <p className="text-gray-600">
                  {colaborador.endereco.bairro} - {colaborador.endereco.cidade}/{colaborador.endereco.estado}
                </p>
                <p className="text-gray-500 text-xs font-mono mt-2">
                  CEP: {formatarCep(colaborador.endereco.cep)}
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}