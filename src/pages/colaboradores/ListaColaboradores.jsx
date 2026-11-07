import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  listarColaboradores,
  desativarColaborador,
  reativarColaborador,
} from "../../api/colaboradores";
import ModalConfirmacao from "../../components/comum/ModalConfirmacao";
import { useAuth } from "../../contexts/AuthContext";
import { PERMISSAO } from "../../constants/permissoes";
import { temPermissao } from "../../utils/permissoes";
import { formatarTelefone, telefoneContemBusca } from "../../utils/formatacao";

function normalizarTextoComparacao(valor) {
  return (valor || "")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();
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

/*
 * Selo de ativo ou inativo, o mesmo no cartão e na tabela.
 */
function SeloStatusColaborador({ ativo }) {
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
 * Ações de cada colaborador, as mesmas no cartão e na tabela. Desativar e
 * ativar só aparecem para quem pode editar, e o botão só abre a
 * confirmação.
 */
function AcoesColaborador({
  colaborador,
  podeEditar,
  estaAtualizando,
  onAlternarStatus,
}) {
  const classeCor = colaborador.ativo
    ? "text-red-500 hover:text-red-700 hover:bg-red-100 focus:outline-none focus:bg-red-100"
    : "text-green-500 hover:text-green-700 hover:bg-green-100 focus:outline-none focus:bg-green-100";

  return (
    <div className="flex items-center justify-end xl:justify-center gap-3">
      <Link
        to={`/colaboradores/${colaborador.id}`}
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
          onClick={() => onAlternarStatus(colaborador)}
          disabled={estaAtualizando}
          title={
            colaborador.ativo ? "Desativar colaborador" : "Ativar colaborador"
          }
          className={`p-2 rounded-full transition-colors flex items-center justify-center ${classeCor} disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {colaborador.ativo ? (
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

export default function ListaColaboradores() {
  const { usuario } = useAuth();
  const [colaboradores, setColaboradores] = useState([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [sucesso, setSucesso] = useState(null);

  // Guarda quais ids estão sendo atualizados (pra desabilitar botões individualmente)
  const [atualizandoIds, setAtualizandoIds] = useState(() => new Set());

  // Colaborador da confirmação de ativar ou desativar (null com o modal fechado)
  const [colaboradorConfirmacao, setColaboradorConfirmacao] = useState(null);

  async function carregarColaboradores() {
    try {
      setErro(null);
      setCarregando(true);
      const dados = await listarColaboradores();
      setColaboradores(Array.isArray(dados) ? dados : []);
    } catch (e) {
      console.error("Erro ao buscar colaboradores:", e);
      setErro("Não foi possível carregar a lista de colaboradores.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarColaboradores();
  }, []);

  const colaboradoresFiltrados = useMemo(() => {
    //const termoBusca = (busca || "").trim().toLowerCase();
    const termoBusca = normalizarTextoComparacao(busca);
    if (!termoBusca) return colaboradores;

    return colaboradores.filter((colaborador) => {
      const nome = normalizarTextoComparacao(colaborador?.nome);
      const cargo = normalizarTextoComparacao(formatarCargo(colaborador?.cargo, colaborador?.acesso_sistema));
      //const nome = (colaborador?.nome || "").toLowerCase();
      //const telefone = String(colaborador?.telefone || "");
      //const cargo = (colaborador?.cargo || "").toLowerCase();

      return (
        nome.includes(termoBusca) ||
        telefoneContemBusca(colaborador?.telefone, termoBusca) ||
        cargo.includes(termoBusca)
      );
    });
  }, [colaboradores, busca]);

  // Chamada pelo modal de confirmação. O erro sobe para o modal, que mostra
  // a mensagem e continua aberto.
  async function alternarStatus(colaborador) {
    if (!colaborador?.id) return;

    const id = colaborador.id;

    setAtualizandoIds((anterior) => {
      const novoSet = new Set(anterior);
      novoSet.add(id);
      return novoSet;
    });

    try {
      setSucesso(null);

      const atualizado = colaborador.ativo
        ? await desativarColaborador(colaborador.id)
        : await reativarColaborador(colaborador.id);

      setColaboradores((anterior) =>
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
          ? "Colaborador ativado com sucesso."
          : "Colaborador desativado com sucesso."
      );
    } finally {
      setAtualizandoIds((anterior) => {
        const novoSet = new Set(anterior);
        novoSet.delete(id);
        return novoSet;
      });
    }
  }

  const podeCadastrar = temPermissao(usuario, PERMISSAO.CADASTRAR_COLABORADOR);
  const podeEditar = temPermissao(usuario, PERMISSAO.EDITAR_COLABORADOR);

  // A confirmação desativa o colaborador ativo e ativa o inativo.
  const ehDesativacao = Boolean(colaboradorConfirmacao?.ativo);

  return (
    <div className="space-y-4">
      <ModalConfirmacao
        estaAberto={colaboradorConfirmacao !== null}
        titulo={ehDesativacao ? "Desativar colaborador" : "Ativar colaborador"}
        pergunta={`Deseja realmente ${ehDesativacao ? "desativar" : "ativar"} o colaborador ${colaboradorConfirmacao?.nome}?`}
        textoBotao={ehDesativacao ? "Desativar" : "Ativar"}
        textoBotaoEnviando={ehDesativacao ? "Desativando..." : "Ativando..."}
        cor={ehDesativacao ? "vermelho" : "verde"}
        mensagemErroPadrao="Não foi possível alterar o status do colaborador."
        onFechar={() => setColaboradorConfirmacao(null)}
        onConfirmar={() => alternarStatus(colaboradorConfirmacao)}
      />

      {/* Título */}
      <h1 className="text-2xl font-bold mb-2">Colaboradores</h1>

      {/* Barra de busca */}
      <div className="flex items-center w-full gap-2">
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
            placeholder="Buscar por nome, telefone ou cargo..."
            aria-label="Buscar por nome, telefone ou cargo"
            className="w-full border border-blue-600 rounded-full pl-8 pr-4 py-2 text-sm transition-all focus:outline-none focus:ring-1 focus:border-blue-500 focus:ring-blue-500"
          />
        </div>

        {podeCadastrar && (
          <Link
            to="/colaboradores/novo"
            title="Novo colaborador"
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
        <p className="flex items-center justify-center mt-8 text-gray-500 text-sm font-bold">Carregando colaboradores...</p>
      ) : colaboradoresFiltrados.length === 0 ? (
        <div className="text-sm text-gray-600">
          Nenhum colaborador encontrado.
        </div>
      ) : (
        <div className="hidden xl:block overflow-x-auto w-full border border-gray-300 bg-white rounded-lg shadow-xl">
          <table className="w-full text-sm text-left border-collapse table-fixed">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Nome</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap w-1/5">Telefone</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap w-1/5">Cargo</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-24">Status</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-40">Ações</th>
              </tr>
            </thead>
            <tbody>
              {colaboradoresFiltrados.map((colaborador) => {
                const estaAtualizando = atualizandoIds.has(colaborador.id);

                const cargoExibicao = formatarCargo(colaborador.cargo, colaborador.acesso_sistema);

                return (
                  <tr key={colaborador.id} className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium truncate max-w-0" title={colaborador.nome}>
                      {colaborador.nome}
                    </td>
                    <td className="px-4 py-3 truncate max-w-0" title={formatarTelefone(colaborador.telefone)}>
                      {formatarTelefone(colaborador.telefone)}
                    </td>
                    <td className="px-4 py-3 truncate max-w-0" title={cargoExibicao}>
                      {cargoExibicao}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <SeloStatusColaborador ativo={colaborador.ativo} />
                    </td>

                    <td className="px-4 py-3">
                      <AcoesColaborador
                        colaborador={colaborador}
                        podeEditar={podeEditar}
                        estaAtualizando={estaAtualizando}
                        onAlternarStatus={setColaboradorConfirmacao}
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
       * Abaixo de 1280 px, os colaboradores aparecem em cartões no lugar da
       * tabela, como na lista das ordens de serviço.
       */}
      {!carregando && colaboradoresFiltrados.length > 0 && (
        <ul className="space-y-3 xl:hidden">
          {colaboradoresFiltrados.map((colaborador) => {
            const cargoExibicao = formatarCargo(
              colaborador.cargo,
              colaborador.acesso_sistema,
            );

            return (
              <li
                key={colaborador.id}
                className="border border-gray-300 bg-white rounded-lg shadow-sm p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 text-sm text-gray-900 font-medium break-words">
                    {colaborador.nome}
                  </p>

                  <SeloStatusColaborador ativo={colaborador.ativo} />
                </div>

                <div className="mt-1 text-sm text-gray-500">
                  <p>Telefone: {formatarTelefone(colaborador.telefone)}</p>
                  <p>Cargo: {cargoExibicao || "-"}</p>
                </div>

                <div className="mt-3">
                  <AcoesColaborador
                    colaborador={colaborador}
                    podeEditar={podeEditar}
                    estaAtualizando={atualizandoIds.has(colaborador.id)}
                    onAlternarStatus={setColaboradorConfirmacao}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {!carregando && (
        <p className="text-xs text-gray-500">
          Total: {colaboradoresFiltrados.length} colaborador(es)
        </p>
      )}
    </div>
  );
}