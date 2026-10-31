import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { listarOrcamentos, buscarOrcamento } from "../../api/orcamentos";
import ModalEnvioOrcamento from "../../components/orcamentos/ModalEnvioOrcamento";
import ModalDecisaoOrcamento from "../../components/orcamentos/ModalDecisaoOrcamento";
import{ 
  processarEnvioOrcamento,
  processarDecisaoOrcamento,
  obterMensagemErroOrcamento,
  obterAcoesDisponiveisOrcamento,
} from "../../utils/orcamentoAcoes";
import CaixaMensagem from "../../components/comum/CaixaMensagem";
import { PERMISSAO } from "../../constants/permissoes";
import { temPermissao } from "../../utils/permissoes";
import { useMensagemNavegacao } from "../../hooks/useMensagemNavegacao";

const STATUS_ORCAMENTO_LABEL = {
  RASCUNHO: "Rascunho",
  DEFINICAO_TECNICA: "Definição técnica",
  AVALIACAO_TECNICA: "Avaliação técnica",
  PRECIFICACAO: "Precificação",
  A_ENVIAR: "A enviar",
  AGUARDANDO_APROVACAO: "Aguardando aprovação",
  APROVADO: "Aprovado",
  REPROVADO: "Reprovado",
};


const TIPO_ORCAMENTO_LABEL = {
  FIXO: "Fixo",
  AVALIACAO: "Avaliação",
  "FIXO/AVALIACAO": "Fixo/Avaliação",
};


const STATUS_ORCAMENTO_CLASSE = {
  RASCUNHO:
    "bg-gray-100 text-gray-700 border border-gray-200",

  DEFINICAO_TECNICA:
    "bg-yellow-100 text-yellow-700 border border-yellow-200",

  AVALIACAO_TECNICA:
    "bg-amber-100 text-amber-700 border border-amber-200",

  PRECIFICACAO:
    "bg-purple-100 text-purple-700 border border-purple-200",

  A_ENVIAR:
    "bg-orange-100 text-orange-700 border border-orange-200",

  AGUARDANDO_APROVACAO:
    "bg-blue-100 text-blue-700 border border-blue-200",

  APROVADO:
    "bg-green-100 text-green-700 border border-green-200",

  REPROVADO:
    "bg-red-100 text-red-700 border border-red-200",
};


function normalizarTextoComparacao(valor) {
  return String(valor || "")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();
}


function formatarData(data) {
  if (!data) {
    return "-";
  }

  const dataObj = new Date(data);

  if (Number.isNaN(dataObj.getTime())) {
    return "-";
  }

  return dataObj.toLocaleDateString("pt-BR");
}


function formatarValor(valor) {
  if (
    valor === null ||
    valor === undefined ||
    valor === ""
  ) {
    return "-";
  }

  const valorNumerico = Number(valor);

  if (Number.isNaN(valorNumerico)) {
    return "-";
  }

  return valorNumerico.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}


function formatarTipoOrcamento(tipo) {
  return TIPO_ORCAMENTO_LABEL[tipo] || "-";
}


function formatarStatusOrcamento(status) {
  return STATUS_ORCAMENTO_LABEL[status] || status || "-";
}


export function ListaOrcamentos() {
  const { usuario } = useAuth();
  const [orcamentos, setOrcamentos] = useState([]);
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("TODOS");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [orcamentoEnvio, setOrcamentoEnvio] = useState(null);
  const [carregandoEnvioId, setCarregandoEnvioId] = useState(null);
  const [orcamentoDecisao, setOrcamentoDecisao] = useState(null);
  const [erroAcao, setErroAcao] = useState(null);
  const [mensagemSucesso, setMensagemSucesso] = useMensagemNavegacao();

  async function carregarOrcamentos() {
    try {
      setErro(null);
      setCarregando(true);

      const dados = await listarOrcamentos();

      setOrcamentos(
        Array.isArray(dados)
          ? dados
          : []
      );
    } catch (e) {
      console.error(
        "Erro ao buscar orçamentos:",
        e
      );

      setErro(
        "Não foi possível carregar a lista de orçamentos."
      );
    } finally {
      setCarregando(false);
    }
  }


  useEffect(() => {
    carregarOrcamentos();
  }, []);


  async function abrirEnvio(
    orcamento
  ) {
    if (
      orcamento.esta_vencido
    ) {
      return;
    }


    try {
      setErroAcao(
        null
      );

      setCarregandoEnvioId(
        orcamento.id
      );


      /*
      * A listagem não contém o snapshot
      * de e-mail do cliente.
      *
      * Carregamos o detalhe antes de
      * apresentar o modal.
      */
      const detalhes =
        await buscarOrcamento(
          orcamento.id
        );


      /*
      * O backend continua sendo autoridade,
      * mas evitamos abrir o modal se o estado
      * mudou desde a última listagem.
      */
      if (
        detalhes.status !==
        "A_ENVIAR"
      ) {
        setErroAcao(
          "O orçamento não está mais disponível para envio."
        );

        setOrcamentos(
          (
            orcamentosAtuais
          ) =>
            orcamentosAtuais.map(
              (item) =>
                item.id ===
                detalhes.id
                  ? {
                      ...item,
                      status:
                        detalhes.status,
                      esta_vencido:
                        detalhes.esta_vencido,
                    }
                  : item
            )
        );

        return;
      }


      setOrcamentoEnvio(
        detalhes
      );
    } catch (error) {
      console.error(
        "Erro ao carregar orçamento para envio:",
        error
      );


      setErroAcao(
        obterMensagemErroOrcamento(
          error,
          "Não foi possível carregar os dados do orçamento para envio."
        )
      );
    } finally {
      setCarregandoEnvioId(
        null
      );
    }
  }


  async function confirmarEnvioLista(
    dados
  ) {
    const resultado =
      await processarEnvioOrcamento(
        orcamentoEnvio.id,
        dados.forma_envio
      );


    /*
    * Para a tabela basta atualizar os
    * campos que fazem parte do resumo.
    */
    setOrcamentos(
      (
        orcamentosAtuais
      ) =>
        orcamentosAtuais.map(
          (item) =>
            item.id ===
            orcamentoEnvio.id
              ? {
                  ...item,

                  status:
                    resultado.status,

                  esta_vencido:
                    false,
                }
              : item
        )
    );


    return resultado;
  }


  async function confirmarDecisaoLista({
    tipo,
    dados = {},
  }) {
    const resultado =
      await processarDecisaoOrcamento(
        orcamentoDecisao.id,
        tipo,
        dados
      );


    setOrcamentos(
      (
        orcamentosAtuais
      ) =>
        orcamentosAtuais.map(
          (item) =>
            item.id ===
            orcamentoDecisao.id
              ? {
                  ...item,

                  status:
                    resultado.status,

                  esta_vencido:
                    false,
                }
              : item
        )
    );


    return resultado;
  }


  const orcamentosFiltrados = useMemo(() => {
    const termoBusca = (
      normalizarTextoComparacao(busca)
    );

    return orcamentos.filter(
      (orcamento) => {
        const numero = String(
          orcamento?.id || ""
        );

        const cliente = (
          normalizarTextoComparacao(
            orcamento?.cliente_nome
          )
        );

        const data = (
          normalizarTextoComparacao(
            formatarData(
              orcamento?.criado_em
            )
          )
        );

        const correspondeBusca = (
          !termoBusca ||
          numero.includes(termoBusca) ||
          cliente.includes(termoBusca) ||
          data.includes(termoBusca)
        );


        let correspondeStatus = true;

        if (
          filtroStatus === "VENCIDO"
        ) {
          correspondeStatus = (
            orcamento?.esta_vencido === true
          );
        } else if (
          filtroStatus !== "TODOS"
        ) {
          correspondeStatus = (
            orcamento?.status === filtroStatus
          );
        }


        return (
          correspondeBusca &&
          correspondeStatus
        );
      }
    );
  }, [
    orcamentos,
    busca,
    filtroStatus,
  ]);


  const podeCriar = temPermissao(usuario, PERMISSAO.CRIAR_ORCAMENTO);
  const podeVerValores = temPermissao(usuario, PERMISSAO.VER_VALORES_ORCAMENTO);

  return (
    <>
      <ModalEnvioOrcamento
        estaAberto={
          Boolean(
            orcamentoEnvio
          )
        }
        onFechar={() =>
          setOrcamentoEnvio(
            null
          )
        }
        onConfirmar={
          confirmarEnvioLista
        }
        orcamento={
          orcamentoEnvio
        }
      />

      <ModalDecisaoOrcamento
        estaAberto={
          Boolean(
            orcamentoDecisao
          )
        }
        onFechar={() =>
          setOrcamentoDecisao(
            null
          )
        }
        onConfirmar={
          confirmarDecisaoLista
        }
        orcamento={
          orcamentoDecisao
        }
        modoInicial="ESCOLHER"
      />

      <div className="space-y-4">
        <h1 className="text-2xl font-bold mb-2">
          Orçamentos
        </h1>

        <div className="flex items-center w-full gap-2">
          <div className="flex gap-4">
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
                onChange={(e) => {
                  setBusca(e.target.value);
                }}
                placeholder="Buscar por N°, Cliente ou Data"
                className="w-72 border border-blue-600 rounded-full pl-8 pr-4 py-2 text-sm transition-all focus:outline-none focus:ring-1 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>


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
                  d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z"
                />
              </svg>

              <select
                value={filtroStatus}
                onChange={(e) => {
                  setFiltroStatus(
                    e.target.value
                  );
                }}
                className="w-48 border border-blue-600 rounded-full pl-8 pr-4 py-2 text-sm text-gray-500 transition-all focus:outline-none focus:ring-1 focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="TODOS">
                  Todos
                </option>

                <option value="RASCUNHO">
                  Rascunho
                </option>

                <option value="DEFINICAO_TECNICA">
                  Definição técnica
                </option>

                <option value="AVALIACAO_TECNICA">
                  Avaliação técnica
                </option>

                <option value="PRECIFICACAO">
                  Precificação
                </option>

                <option value="A_ENVIAR">
                  A enviar
                </option>

                <option value="AGUARDANDO_APROVACAO">
                  Aguardando aprovação
                </option>

                <option value="APROVADO">
                  Aprovado
                </option>

                <option value="REPROVADO">
                  Reprovado
                </option>

                <option value="VENCIDO">
                  Vencidos
                </option>
              </select>
            </div>
          </div>


          {podeCriar && (
            <Link
              to="/orcamentos/novo"
              title="Novo orçamento"
              className="flex shrink-0 items-center justify-center w-10 h-10 bg-green-600 text-white rounded-full hover:bg-green-700 shadow-md hover:shadow-lg transition-all focus:outline-none focus:bg-green-700 focus:ring-1 focus:ring-green-500 ml-auto"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2.5}
                stroke="currentColor"
                className="size-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 4.5v15m7.5-7.5h-15"
                />
              </svg>
            </Link>
          )}
        </div>


        {erro && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md shadow-sm text-sm font-bold text-red-800 flex justify-between">
            <span>
              {erro}
            </span>

            <button
              type="button"
              onClick={() => {
                setErro(null);
              }}
              className="text-red-700 hover:text-red-900"
              title="Fechar mensagem"
            >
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
            </button>
          </div>
        )}


        {erroAcao && <CaixaMensagem>{erroAcao}</CaixaMensagem>}

        {mensagemSucesso && (
          <CaixaMensagem
            tipo="sucesso"
            onFechar={() => setMensagemSucesso(null)}
          >
            {mensagemSucesso}
          </CaixaMensagem>
        )}


        {carregando ? (
          <p className="flex items-center justify-center mt-8 text-gray-500 text-sm font-bold">
            Carregando orçamentos...
          </p>
        ) : orcamentosFiltrados.length === 0 ? (
          <div className="text-sm text-gray-600">
            Nenhum orçamento encontrado.
          </div>
        ) : (
          <div className="overflow-x-auto w-full border border-gray-300 bg-white rounded-lg shadow-xl">
            <table className="w-full text-sm text-left border-collapse table-fixed min-w-[760px]">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap w-16">
                    N°
                  </th>

                  <th className="px-4 py-3 font-semibold whitespace-nowrap">
                    Cliente
                  </th>

                  <th className="px-4 py-3 font-semibold whitespace-nowrap w-28">
                    Data
                  </th>

                  <th className="px-4 py-3 font-semibold whitespace-nowrap w-36">
                    Tipo
                  </th>

                  {podeVerValores && (
                    <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-28">
                      Valor (R$)
                    </th>
                  )}

                  <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-48">
                    Status
                  </th>

                  <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-28">
                    Ações
                  </th>
                </tr>
              </thead>

              <tbody>
                {orcamentosFiltrados.map(
                  (orcamento) => {
                    const statusLabel = (
                      formatarStatusOrcamento(
                        orcamento.status
                      )
                    );

                    const statusClasse = (
                      STATUS_ORCAMENTO_CLASSE[
                        orcamento.status
                      ] ||
                      "bg-gray-100 text-gray-700 border border-gray-200"
                    );

                    const acoes = obterAcoesDisponiveisOrcamento(orcamento, usuario);

                    return (
                      <tr
                        key={orcamento.id}
                        className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-4 py-3 font-medium truncate max-w-0">
                          {orcamento.id}
                        </td>


                        <td
                          className="px-4 py-3 truncate max-w-0"
                          title={
                            orcamento.cliente_nome ||
                            ""
                          }
                        >
                          {orcamento.cliente_nome || "-"}
                        </td>


                        <td
                          className="px-4 py-3 truncate max-w-0"
                          title={
                            formatarData(
                              orcamento.criado_em
                            )
                          }
                        >
                          {formatarData(
                            orcamento.criado_em
                          )}
                        </td>


                        <td
                          className="px-4 py-3 truncate max-w-0"
                          title={
                            formatarTipoOrcamento(
                              orcamento.tipo_orcamento
                            )
                          }
                        >
                          {formatarTipoOrcamento(
                            orcamento.tipo_orcamento
                          )}
                        </td>


                        {podeVerValores && (
                          <td
                            className="px-4 py-3 text-center truncate max-w-0"
                            title={
                              formatarValor(
                                orcamento.valor_total
                              )
                            }
                          >
                            {formatarValor(
                              orcamento.valor_total
                            )}
                          </td>
                        )}


                        <td className="px-4 py-3 text-center">
                          <div className="flex flex-col items-center gap-1">
                            <span
                              className={
                                "inline-flex justify-center w-40 px-2 py-1 rounded-lg text-xs " +
                                statusClasse
                              }
                            >
                              {statusLabel}
                            </span>

                            {orcamento.esta_vencido && (
                              <span className="inline-flex justify-center w-40 px-2 py-1 rounded-lg text-xs bg-gray-100 text-gray-700 border border-gray-300">
                                Vencido
                              </span>
                            )}
                          </div>
                        </td>


                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-2">
                            <Link
                              to={`/orcamentos/${orcamento.id}`}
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


                            {acoes.editarRascunho && (
                              <Link
                                to={`/orcamentos/${orcamento.id}/editar`}
                                state={{
                                  voltarPara: "/orcamentos",
                                }}
                                title="Editar orçamento"
                                className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-full transition-colors focus:bg-blue-100 focus:outline-none flex justify-center items-center"
                              >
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
                                    d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10"
                                  />
                                </svg>
                              </Link>
                            )}

                            {acoes.definirTecnica && (
                              <Link
                                to={`/orcamentos/${orcamento.id}/definicao-tecnica`}
                                state={{
                                  voltarPara: "/orcamentos",
                                }}
                                title="Preencher definição técnica"
                                className="p-2 text-yellow-600 hover:text-yellow-800 hover:bg-yellow-100 rounded-full transition-colors focus:bg-yellow-100 focus:outline-none flex justify-center items-center"
                              >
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
                                    d="M9 12.75 11.25 15 15 9.75M9 3.75h6M10.5 3.75v-1.5h3v1.5M6.75 5.25h10.5A2.25 2.25 0 0 1 19.5 7.5v12A2.25 2.25 0 0 1 17.25 21H6.75A2.25 2.25 0 0 1 4.5 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25Z"
                                  />
                                </svg>
                              </Link>
                            )}

                            {acoes.avaliar && (
                              <Link
                                to={`/orcamentos/${orcamento.id}/avaliacao-tecnica`}
                                state={{
                                  voltarPara: `/orcamentos`,
                                }}
                                title="Realizar avaliação técnica"
                                className="p-2 text-amber-600 hover:text-amber-800 hover:bg-amber-100 rounded-full transition-colors focus:bg-amber-100 focus:outline-none flex justify-center items-center"
                              >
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
                                    d="M9 12.75 11.25 15 15 9.75M9 3.75h6M10.5 3.75v-1.5h3v1.5M6.75 5.25h10.5A2.25 2.25 0 0 1 19.5 7.5v12A2.25 2.25 0 0 1 17.25 21H6.75A2.25 2.25 0 0 1 4.5 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25Z"
                                  />
                                </svg>
                              </Link>
                            )}

                            {acoes.precificar && (
                              <Link
                                to={`/orcamentos/${orcamento.id}/precificacao`}
                                state={{
                                  voltarPara: `/orcamentos`,
                                }}
                                title="Precificar orçamento"
                                className="p-2 text-amber-600 hover:text-amber-800 hover:bg-amber-100 rounded-full transition-colors focus:bg-amber-100 focus:outline-none flex justify-center items-center"
                              >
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
                                    d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.22 12.768 12 12 12c-.725 0-1.45-.22-2.121-.659-1.172-.879-1.172-2.303 0-3.182 1.171-.879 3.07-.879 4.242 0"
                                  />
                                </svg>
                              </Link>
                            )}

                            {acoes.enviar && (
                              <button
                                type="button"
                                onClick={() =>
                                  abrirEnvio(
                                    orcamento
                                  )
                                }
                                disabled={
                                  orcamento.esta_vencido ||
                                  carregandoEnvioId ===
                                    orcamento.id
                                }
                                title={
                                  orcamento.esta_vencido
                                    ? "Orçamento vencido. O envio não pode ser realizado."
                                    : "Enviar orçamento"
                                }
                                className="p-2 text-orange-600 hover:text-orange-800 hover:bg-orange-100 rounded-full transition-colors focus:bg-orange-100 focus:outline-none flex justify-center items-center disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {carregandoEnvioId ===
                                orcamento.id ? (
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth={1.5}
                                    stroke="currentColor"
                                    className="size-6 animate-spin"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M16.023 9.348h4.992V4.356m-2.61 14.038A9 9 0 1 1 21 12"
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
                                      d="M21.75 6.75v10.5A2.25 2.25 0 0 1 19.5 19.5h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0-8.69 5.793a1.875 1.875 0 0 1-2.12 0L2.25 6.75"
                                    />
                                  </svg>
                                )}
                              </button>
                            )}

                            {acoes.decidir && (
                              <button
                                type="button"
                                onClick={() =>
                                  setOrcamentoDecisao(
                                    orcamento
                                  )
                                }
                                disabled={
                                  orcamento.esta_vencido
                                }
                                title={
                                  orcamento.esta_vencido
                                    ? "Orçamento vencido. A decisão não pode ser registrada."
                                    : "Registrar decisão"
                                }
                                className="p-2 text-purple-600 hover:text-purple-800 hover:bg-purple-100 rounded-full transition-colors focus:bg-purple-100 focus:outline-none flex justify-center items-center disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v17.25m0 0c-1.472 0-2.882.265-4.185.75M12 20.25c1.472 0 2.882.265 4.185.75M18.75 4.97A48.416 48.416 0 0 0 12 4.5c-2.291 0-4.545.16-6.75.47m13.5 0c1.01.143 2.01.317 3 .52m-3-.52 2.62 10.726c.122.499-.106 1.028-.589 1.202a5.988 5.988 0 0 1-2.031.352 5.988 5.988 0 0 1-2.031-.352c-.483-.174-.711-.703-.59-1.202L18.75 4.971Zm-16.5.52c.99-.203 1.99-.377 3-.52m0 0 2.62 10.726c.122.499-.106 1.028-.589 1.202a5.989 5.989 0 0 1-2.031.352 5.989 5.989 0 0 1-2.031-.352c-.483-.174-.711-.703-.59-1.202L5.25 4.971Z" />
                                </svg>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  }
                )}
              </tbody>
            </table>
          </div>
        )}


        {!carregando && (
          <p className="text-xs text-gray-500">
            Total: {orcamentosFiltrados.length} orçamento(s)
          </p>
        )}
      </div>
    </>
  );
}