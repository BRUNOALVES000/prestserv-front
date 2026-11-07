import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  listarServicos,
  desativarServico,
  reativarServico,
} from "../../api/servicos";
import ModalConfirmacao from "../../components/comum/ModalConfirmacao";
import {
  TIPO_PRECO_SERVICO,
  TIPO_PRECO_SERVICO_LABEL,
  UNIDADE_MEDIDA_SERVICO_LABEL,
} from "../../constants/servicos";
import { useAuth } from "../../contexts/AuthContext";
import { PERMISSAO } from "../../constants/permissoes";
import { temPermissao } from "../../utils/permissoes";

function formatarTipoPreco(tipoPreco) {
  return TIPO_PRECO_SERVICO_LABEL[tipoPreco] || "-";
}

function formatarUnidadeMedida(unidadeMedida) {
  if (!unidadeMedida) {
    return "-";
  }

  return UNIDADE_MEDIDA_SERVICO_LABEL[unidadeMedida] || unidadeMedida;
}

function formatarPrecoDisplay(tipoPreco, preco) {
  if(
    tipoPreco === TIPO_PRECO_SERVICO.AVALIACAO ||
    preco === null ||
    preco === undefined ||
    preco === ""
  ) {
    return "-";
  }

  const precoNumerico = Number(preco);

  if (Number.isNaN(precoNumerico)) {
    return "-";
  }

  return precoNumerico.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/*
 * Selo de ativo ou inativo, o mesmo no cartão e na tabela.
 */
function SeloStatusServico({ ativo }) {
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
 * Ações de cada serviço, as mesmas no cartão e na tabela. Desativar e
 * ativar só aparecem para quem pode editar, e o botão só abre a
 * confirmação.
 */
function AcoesServico({
  servico,
  podeEditar,
  estaAtualizando,
  onAlternarStatus,
}) {
  const classeCor = servico.ativo
    ? "text-red-500 hover:text-red-700 hover:bg-red-100 focus:outline-none focus:bg-red-100"
    : "text-green-500 hover:text-green-700 hover:bg-green-100 focus:outline-none focus:bg-green-100";

  return (
    <div className="flex items-center justify-end xl:justify-center gap-3">
      <Link
        to={`/servicos/${servico.id}`}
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
          onClick={() => onAlternarStatus(servico)}
          disabled={estaAtualizando}
          title={servico.ativo ? "Desativar serviço" : "Ativar serviço"}
          className={`p-2 rounded-full transition-colors flex items-center justify-center ${classeCor} disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {servico.ativo ? (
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

export default function ListaServicos() {
  const { usuario } = useAuth();
  const [servicos, setServicos] = useState([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [sucesso, setSucesso] = useState(null);
  const [atualizandoIds, setAtualizandoIds] = useState(() => new Set());

  // Serviço da confirmação de ativar ou desativar (null com o modal fechado)
  const [servicoConfirmacao, setServicoConfirmacao] = useState(null);

  async function carregarServicos() {
    try {
      setErro(null);
      setCarregando(true);
      const dados = await listarServicos();
      setServicos(Array.isArray(dados) ? dados : []);
    } catch (e) {
      console.error("Erro ao buscar servicos:", e);
      setErro("Não foi possível carregar a lista de serviços.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarServicos();
  }, []);

  const servicosFiltrados = useMemo(() => {
    const termoBusca = (busca || "").trim().toLowerCase();
    if (!termoBusca) return servicos;

    return servicos.filter((servico) => {
      const nome = (servico?.nome || "").toLowerCase();
      const tipoPreco = (servico?.tipo_preco || "").toLowerCase();
      const tipoPrecoLabel = (formatarTipoPreco(servico?.tipo_preco) || "").toLowerCase();
      return nome.includes(termoBusca) || tipoPreco.includes(termoBusca) || tipoPrecoLabel.includes(termoBusca);
    });
  }, [servicos, busca]);

  // Chamada pelo modal de confirmação. O erro sobe para o modal, que mostra
  // a mensagem e continua aberto.
  async function alternarStatus(servico) {
    if (!servico?.id) return;

    const id = servico.id;

    setAtualizandoIds((anterior) => {
      const novoSet = new Set(anterior);
      novoSet.add(id);
      return novoSet;
    });

    try {
      setSucesso(null);

      const atualizado = servico.ativo
        ? await desativarServico(servico.id)
        : await reativarServico(servico.id);

      setServicos((anterior) => 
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
          ? "Serviço ativado com sucesso."
          : "Serviço desativado com sucesso."
      );
    } finally {
      setAtualizandoIds((anterior) => {
        const novoSet = new Set(anterior);
        novoSet.delete(id);
        return novoSet;
      });
    }
  }

  const podeCadastrar = temPermissao(usuario, PERMISSAO.CADASTRAR_SERVICO);
  const podeEditar = temPermissao(usuario, PERMISSAO.EDITAR_SERVICO);
  const podeVerPreco = temPermissao(usuario, PERMISSAO.VER_PRECOS_SERVICO);

  // A confirmação desativa o serviço ativo e ativa o inativo.
  const ehDesativacao = Boolean(servicoConfirmacao?.ativo);

  return (
    <div className="space-y-4">
      <ModalConfirmacao
        estaAberto={servicoConfirmacao !== null}
        titulo={ehDesativacao ? "Desativar serviço" : "Ativar serviço"}
        pergunta={`Deseja realmente ${ehDesativacao ? "desativar" : "ativar"} o serviço ${servicoConfirmacao?.nome}?`}
        textoBotao={ehDesativacao ? "Desativar" : "Ativar"}
        textoBotaoEnviando={ehDesativacao ? "Desativando..." : "Ativando..."}
        cor={ehDesativacao ? "vermelho" : "verde"}
        mensagemErroPadrao="Não foi possível alterar o status do serviço."
        onFechar={() => setServicoConfirmacao(null)}
        onConfirmar={() => alternarStatus(servicoConfirmacao)}
      />

      {/* Título */}
      <h1 className="text-2xl font-bold mb-2">Catálogo de serviços</h1>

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
            placeholder="Buscar por nome ou tipo de preço..."
            aria-label="Buscar por nome ou tipo de preço"
            className="w-full border border-blue-600 rounded-full pl-8 pr-4 py-2 text-sm transition-all focus:outline-none focus:ring-1 focus:border-blue-500 focus:ring-blue-500"
          />
        </div>

        {podeCadastrar && (
          <Link
            to="/servicos/novo"
            title="Novo serviço"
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
        <p className="flex items-center justify-center mt-8 text-gray-500 text-sm font-bold">Carregando serviços...</p>
      ) : servicosFiltrados.length === 0 ? (
        <div className="text-sm text-gray-600">
          Nenhum serviço encontrado.
        </div>
      ) : (
        <div className="hidden xl:block overflow-x-auto w-full border border-gray-300 bg-white rounded-lg shadow-xl">
          <table className="w-full text-sm text-left border-collapse table-fixed">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Nome</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Descrição</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap w-24">Tipo</th>
                {podeVerPreco && (
                  <th className="px-4 py-3 font-semibold whitespace-nowrap w-28 text-center">Preço (R$)</th>
                )}
                <th className="px-4 py-3 font-semibold whitespace-nowrap w-36 text-center">Unidade de medida</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap w-24 text-center">Status</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap w-32 text-center">Ações</th>
              </tr>
            </thead>
            <tbody>
              {servicosFiltrados.map((servico) => {
                const estaAtualizando = atualizandoIds.has(servico.id);

                return (
                  <tr key={servico.id} className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium truncate max-w-0" title={servico.nome}>
                      {servico.nome}
                    </td>
                    <td className="px-4 py-3 truncate max-w-0" title={servico.descricao}>
                      {servico.descricao}
                    </td>
                    <td className="px-4 py-3 truncate max-w-0" title={formatarTipoPreco(servico.tipo_preco)}>
                      {formatarTipoPreco(servico.tipo_preco)}
                    </td>
                    {podeVerPreco && (
                      <td className="px-4 py-3 text-center truncate max-w-0" title={formatarPrecoDisplay(servico.tipo_preco, servico.preco)}>
                        {formatarPrecoDisplay(servico.tipo_preco, servico.preco)}
                      </td>
                    )}
                    <td className="px-4 py-3 text-center truncate max-w-0" title={formatarUnidadeMedida(servico.unidade_medida)}>
                      {formatarUnidadeMedida(servico.unidade_medida)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <SeloStatusServico ativo={servico.ativo} />
                    </td>

                    <td className="px-4 py-3">
                      <AcoesServico
                        servico={servico}
                        podeEditar={podeEditar}
                        estaAtualizando={estaAtualizando}
                        onAlternarStatus={setServicoConfirmacao}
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
       * Abaixo de 1280 px, os serviços aparecem em cartões no lugar da
       * tabela, como na lista das ordens de serviço. A descrição, que costuma
       * ser longa, fica só na tabela e no detalhe.
       */}
      {!carregando && servicosFiltrados.length > 0 && (
        <ul className="space-y-3 xl:hidden">
          {servicosFiltrados.map((servico) => {
            const preco = formatarPrecoDisplay(servico.tipo_preco, servico.preco);
            const unidade = formatarUnidadeMedida(servico.unidade_medida);

            return (
              <li
                key={servico.id}
                className="border border-gray-300 bg-white rounded-lg shadow-sm p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 text-sm text-gray-900 font-medium break-words">
                    {servico.nome}
                  </p>

                  <SeloStatusServico ativo={servico.ativo} />
                </div>

                <div className="mt-1 text-sm text-gray-500">
                  <p>Tipo: {formatarTipoPreco(servico.tipo_preco)}</p>
                  {podeVerPreco && <p>Preço (R$): {preco}</p>}
                  <p>Unidade de medida: {unidade}</p>
                </div>

                <div className="mt-3">
                  <AcoesServico
                    servico={servico}
                    podeEditar={podeEditar}
                    estaAtualizando={atualizandoIds.has(servico.id)}
                    onAlternarStatus={setServicoConfirmacao}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {!carregando && (
        <p className="text-xs text-gray-500">
          Total: {servicosFiltrados.length} serviço(s)
        </p>
      )}
    </div>
  );
}

{/*
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold mb-2"> Catálogo de serviços</h1>

      <div className="flex items-center w-full gap-2">
        <input
          type="text"
          placeholder="Buscar por nome..."
          className="w-full md:max-w-md border border-gray-600 rounded-full px-4 py-2 text-sm transition-all focus:outline-none focus:ring-1 focus:border-blue-500 focus:ring-blue-500"
        />

        <button
          type="button"
          onClick={() => {}}
          title="Buscar"
          className="flex shrink-0 items-center justify-center w-10 h-10 bg-blue-600 text-white rounded-full hover:bg-blue-700 shadow-md hover:shadow-lg transition-all focus:outline-none focus:bg-blue-700 focus:ring-1 focus:ring-blue-500"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
          </svg>
        </button>

        <Link
          to="/servicos/novo"
          title="Novo serviço"
          className="flex shrink-0 items-center justify-center w-10 h-10 bg-green-600 text-white rounded-full hover:bg-green-700 shadow-md hover:shadow-lg transition-all focus:outline-none focus:bg-green-700 focus:ring-1 focus:ring-green-500 ml-auto"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="size-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
        </Link>
      </div>

      <div className="overflow-x-auto w-full border border-gray-300 bg-white rounded-lg shadow-xl">
        <table className="w-full text-sm text-left border-collapse table-fixed min-w-[760px]">
          <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="px-4 py-3 font-semibold whitespace-nowrap w-1/4">Nome</th>
            <th className="px-4 py-3 font-semibold whitespace-nowrap w-1/4">Descrição</th>
            <th className="px-4 py-3 font-semibold whitespace-nowrap w-24">Tipo</th>
            <th className="px-4 py-3 font-semibold whitespace-nowrap w-24 text-center">Preço (R$)</th>
            <th className="px-4 py-3 font-semibold whitespace-nowrap w-24 text-center">Status</th>
            <th className="px-4 py-3 font-semibold whitespace-nowrap w-40 text-center">Ações</th>
          </tr>
          </thead>
          <tbody>
                <tr className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors"> 
                  <td className="px-4 py-3 font-medium truncate max-w-0" title="">
                    Avaliação técnica
                  </td>
                  <td className="px-4 py-3 align-top w-2/5" title="">
                    <p className="line-clamp-3 leading-5 min-h[3.75rem]">
                      Deslocamento, avaliação das atividades a serem realizadas e levantamento de material.
                    </p>
                  </td>
                  <td className="px-4 py-3 truncate max-w-0" title="">
                    Avaliação
                  </td>
                  <td className="px-4 py-3 truncate max-w-0 text-center" title="">
                    -
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="inline-flex justify-center w-16 px-2 py-1 rounded-lg text-xs bg-green-100 text-green-700 border border-green-200">
                      Ativo
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-3">
                      <Link
                        to="/servicos"
                        title="Ver detalhes"
                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors flex items-center justify-center focus:outline-none focus:bg-blue-100"
                      >
                        <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                        </svg>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {}}
                        className="text-red-500 hover:text-red-700 hover:bg-red-100 focus:outline-none focus:bg-red-100"
                      >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                          </svg>
                      </button>
                    </div>
                  </td>
                </tr>
                <tr className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors"> 
                  <td className="px-4 py-3 font-medium align-top w-2/5" title="">
                    <p className="line-clamp-3 leading-5 min-h-[3.75rem]">
                      Serviço em altura acima de 4 metros
                    </p>
                  </td>
                  <td className="px-4 py-3 align-top w-2/5" title="">
                    <p className="line-clamp-3 leading-5 min-h-[3.75rem]">
                      Deslocamento, análise preliminar de risco, avaliação das atividades a serem realizadas e levantamento de material.
                    </p>
                  </td>
                  <td className="px-4 py-3 truncate max-w-0" title="">
                    Avaliação
                  </td>
                  <td className="px-4 py-3 truncate max-w-0 text-center" title="">
                    -
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="inline-flex justify-center w-16 px-2 py-1 rounded-lg text-xs bg-green-100 text-green-700 border border-green-200">
                      Ativo
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-3">
                      <Link
                        to="/servicos"
                        title="Ver detalhes"
                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors flex items-center justify-center focus:outline-none focus:bg-blue-100"
                      >
                        <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                        </svg>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {}}
                        className="text-red-500 hover:text-red-700 hover:bg-red-100 focus:outline-none focus:bg-red-100"
                      >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                          </svg>
                      </button>
                    </div>
                  </td>
                </tr>
                <tr className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors"> 
                  <td className="px-4 py-3 font-medium truncate max-w-0" title="">
                    Falha elétrica
                  </td>
                  <td className="px-4 py-3 w-2/5" title="">
                    <p className="line-clamp-3 leading-5 min-h-[3.75rem] flex items-center">
                      Deslocamento e avaliação.
                    </p>
                  </td>
                  <td className="px-4 py-3 truncate max-w-0" title="">
                    Avaliação
                  </td>
                  <td className="px-4 py-3 truncate max-w-0 text-center" title="">
                    -
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="inline-flex justify-center w-16 px-2 py-1 rounded-lg text-xs bg-green-100 text-green-700 border border-green-200">
                      Ativo
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-3">
                      <Link
                        to="/servicos"
                        title="Ver detalhes"
                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors flex items-center justify-center focus:outline-none focus:bg-blue-100"
                      >
                        <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                        </svg>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {}}
                        className="text-red-500 hover:text-red-700 hover:bg-red-100 focus:outline-none focus:bg-red-100"
                      >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                          </svg>
                      </button>
                    </div>
                  </td>
                </tr>
                <tr className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors"> 
                  <td className="px-4 py-3 font-medium truncate max-w-0" title="">
                    Falha elétrica
                  </td>
                  <td className="px-4 py-3 truncate max-w-0" title="">
                    Deslocamento, avaliação das atividades a serem realizadas e levantamento de material.
                  </td>
                  <td className="px-4 py-3 truncate max-w-0" title="">
                    Avaliação
                  </td>
                  <td className="px-4 py-3 truncate max-w-0 text-center" title="">
                    -
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="inline-flex justify-center w-16 px-2 py-1 rounded-lg text-xs bg-green-100 text-green-700 border border-green-200">
                      Ativo
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-3">
                      <Link
                        to="/servicos"
                        title="Ver detalhes"
                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors flex items-center justify-center focus:outline-none focus:bg-blue-100"
                      >
                        <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                        </svg>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {}}
                        className="text-red-500 hover:text-red-700 hover:bg-red-100 focus:outline-none focus:bg-red-100"
                      >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                          </svg>
                      </button>
                    </div>
                  </td>
                </tr>
                <tr className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors"> 
                  <td className="px-4 py-3 font-medium truncate max-w-0" title="">
                    Instalação de chuveiro simples
                  </td>
                  <td className="px-4 py-3 truncate max-w-0" title="">
                    Insumos inclusos (fita isolante, veda rosca, placa com modulo de saída para cabos), não incluso passagem de cabos e infraestrutura.
                  </td>
                  <td className="px-4 py-3 truncate max-w-0" title="">
                    Fixo
                  </td>
                  <td className="px-4 py-3 truncate max-w-0 text-center" title="">
                    85,00
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="inline-flex justify-center w-16 px-2 py-1 rounded-lg text-xs bg-green-100 text-green-700 border border-green-200">
                      Ativo
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-3">
                      <Link
                        to="/servicos"
                        title="Ver detalhes"
                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors flex items-center justify-center focus:outline-none focus:bg-blue-100"
                      >
                        <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                        </svg>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {}}
                        className="text-red-500 hover:text-red-700 hover:bg-red-100 focus:outline-none focus:bg-red-100"
                      >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                          </svg>
                      </button>
                    </div>
                  </td>
                </tr>
                <tr className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors"> 
                  <td className="px-4 py-3 font-medium truncate max-w-0" title="">
                    Instalação de chuveiro luxo
                  </td>
                  <td className="px-4 py-3 truncate max-w-0" title="">
                    Insumos inclusos (fita isolante, veda rosca, placa com modulo de saída para cabos), não incluso passagem de cabos e infraestrutura.
                  </td>
                  <td className="px-4 py-3 truncate max-w-0" title="">
                    Fixo
                  </td>
                  <td className="px-4 py-3 truncate max-w-0 text-center" title="">
                    125,00
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="inline-flex justify-center w-16 px-2 py-1 rounded-lg text-xs bg-green-100 text-green-700 border border-green-200">
                      Ativo
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-3">
                      <Link
                        to="/servicos"
                        title="Ver detalhes"
                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors flex items-center justify-center focus:outline-none focus:bg-blue-100"
                      >
                        <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                        </svg>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {}}
                        className="text-red-500 hover:text-red-700 hover:bg-red-100 focus:outline-none focus:bg-red-100"
                      >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                          </svg>
                      </button>
                    </div>
                  </td>
                </tr>
                <tr className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors"> 
                  <td className="px-4 py-3 font-medium truncate max-w-0" title="">
                    Instalação de tomada sobreposta
                  </td>
                  <td className="px-4 py-3 truncate max-w-0" title="">
                    Sistema X: Incluso montagem de infraestrutura por canaleta, até 6 metros, metros excedentes deverão ser contabilizados pelo valor por metro de infraestrutura.
                  </td>
                  <td className="px-4 py-3 truncate max-w-0" title="">
                    Fixo
                  </td>
                  <td className="px-4 py-3 truncate max-w-0 text-center" title="">
                    60,00
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="inline-flex justify-center w-16 px-2 py-1 rounded-lg text-xs bg-green-100 text-green-700 border border-green-200">
                      Ativo
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-3">
                      <Link
                        to="/servicos"
                        title="Ver detalhes"
                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors flex items-center justify-center focus:outline-none focus:bg-blue-100"
                      >
                        <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                        </svg>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {}}
                        className="text-red-500 hover:text-red-700 hover:bg-red-100 focus:outline-none focus:bg-red-100"
                      >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                          </svg>
                      </button>
                    </div>
                  </td>
                </tr>
                <tr className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors"> 
                  <td className="px-4 py-3 font-medium truncate max-w-0" title="">
                    Instalação de tomada sobreposta
                  </td>
                  <td className="px-4 py-3 max-w-0" title="">
                    Sistema X: Incluso montagem de infraestrutura por canaleta, até 6 metros, metros excedentes deverão ser contabilizados pelo valor por metro de infraestrutura.
                  </td>
                  <td className="px-4 py-3 truncate max-w-0 " title="">
                    Fixo
                  </td>
                  <td className="px-4 py-3 truncate max-w-0 text-center" title="">
                    60,00
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="inline-flex justify-center w-16 px-2 py-1 rounded-lg text-xs bg-green-100 text-green-700 border border-green-200">
                      Ativo
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-3">
                      <Link
                        to="/servicos"
                        title="Ver detalhes"
                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors flex items-center justify-center focus:outline-none focus:bg-blue-100"
                      >
                        <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                        </svg>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {}}
                        className="text-red-500 hover:text-red-700 hover:bg-red-100 focus:outline-none focus:bg-red-100"
                      >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                          </svg>
                      </button>
                    </div>
                  </td>
                </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
*/}