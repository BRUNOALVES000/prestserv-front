import React, {
  useEffect,
  useState,
} from "react";

import {
  obterMensagemErroOrcamento,
} from "../../utils/orcamentoAcoes";


function formatarData(
  valor
) {
  if (!valor) {
    return "-";
  }

  const dataSomente =
    /^\d{4}-\d{2}-\d{2}$/.test(
      valor
    );

  if (dataSomente) {
    const [
      ano,
      mes,
      dia,
    ] = valor.split("-");

    return `${dia}/${mes}/${ano}`;
  }

  const data =
    new Date(valor);

  if (
    Number.isNaN(
      data.getTime()
    )
  ) {
    return valor;
  }

  return new Intl.DateTimeFormat(
    "pt-BR"
  ).format(data);
}


function obterDataAtualLocal() {
  const agora =
    new Date();

  const ano =
    agora.getFullYear();

  const mes =
    String(
      agora.getMonth() + 1
    ).padStart(
      2,
      "0"
    );

  const dia =
    String(
      agora.getDate()
    ).padStart(
      2,
      "0"
    );

  return `${ano}-${mes}-${dia}`;
}


export default function ModalReatribuicaoAvaliador({
  estaAberto,
  onFechar,
  onConfirmar,
  orcamento = null,
  avaliadores = [],
}) {
  const [
    avaliadorNovo,
    setAvaliadorNovo,
  ] = useState("");

  const [
    novaDataAvaliacao,
    setNovaDataAvaliacao,
  ] = useState("");

  const [
    motivo,
    setMotivo,
  ] = useState("");

  const [
    erro,
    setErro,
  ] = useState(null);

  const [
    submetendo,
    setSubmetendo,
  ] = useState(false);


  useEffect(() => {
    if (!estaAberto) {
      return;
    }

    setAvaliadorNovo("");
    setNovaDataAvaliacao("");
    setMotivo("");
    setErro(null);
    setSubmetendo(false);
  }, [
    estaAberto,
    orcamento?.id,
  ]);


  useEffect(() => {
    if (!estaAberto) {
      return;
    }

    function aoPressionarTecla(
      event
    ) {
      if (
        event.key ===
          "Escape" &&
        !submetendo
      ) {
        onFechar();
      }
    }

    window.addEventListener(
      "keydown",
      aoPressionarTecla
    );

    return () => {
      window.removeEventListener(
        "keydown",
        aoPressionarTecla
      );
    };
  }, [
    estaAberto,
    submetendo,
    onFechar,
  ]);


  if (
    !estaAberto ||
    !orcamento
  ) {
    return null;
  }


  const dataAtual =
    obterDataAtualLocal();

  const dataAvaliacaoAtual =
    orcamento.data_avaliacao ||
    "";

  const dataAvaliacaoPassou =
    dataAvaliacaoAtual &&
    dataAvaliacaoAtual <
      dataAtual;

  const novaDataObrigatoria =
    !dataAvaliacaoAtual ||
    dataAvaliacaoPassou;


  const avaliadoresDisponiveis =
    avaliadores.filter(
      (avaliador) =>
        Number(
          avaliador.id
        ) !==
        Number(
          orcamento
            .avaliador_responsavel
        )
    );


  async function confirmar(
    event
  ) {
    event.preventDefault();

    setErro(null);


    if (!avaliadorNovo) {
      setErro(
        "Selecione o novo avaliador responsável."
      );

      return;
    }


    if (!motivo.trim()) {
      setErro(
        "Informe o motivo da reatribuição."
      );

      return;
    }


    if (
      motivo.trim().length >
      500
    ) {
      setErro(
        "O motivo da reatribuição deve possuir no máximo 500 caracteres."
      );

      return;
    }


    if (
      novaDataObrigatoria &&
      !novaDataAvaliacao
    ) {
      setErro(
        "Informe uma nova data para a avaliação."
      );

      return;
    }


    if (
      novaDataAvaliacao &&
      novaDataAvaliacao <
        dataAtual
    ) {
      setErro(
        "A nova data da avaliação não pode ser anterior à data atual."
      );

      return;
    }


    const dados = {
      avaliador_novo:
        Number(
          avaliadorNovo
        ),

      motivo:
        motivo.trim(),
    };


    /*
     * O backend permite omitir
     * nova_data_avaliacao.
     *
     * Portanto não enviamos:
     *
     * nova_data_avaliacao: ""
     *
     * pois um DateField não deve
     * receber string vazia.
     */
    if (
      novaDataAvaliacao
    ) {
      dados.nova_data_avaliacao =
        novaDataAvaliacao;
    }


    try {
      setSubmetendo(
        true
      );

      await onConfirmar(
        dados
      );

      onFechar();
    } catch (error) {
      console.error(
        "Erro ao reatribuir avaliador:",
        error
      );

      setErro(
        obterMensagemErroOrcamento(
          error,
          "Não foi possível reatribuir o avaliador."
        )
      );
    } finally {
      setSubmetendo(
        false
      );
    }
  }


  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (
          event.target ===
            event.currentTarget &&
          !submetendo
        ) {
          onFechar();
        }
      }}
    >
      <div className="w-full max-w-xl max-h-[90vh] md:ml-64 bg-white rounded-lg shadow-xl overflow-y-auto">
        <form
          onSubmit={
            confirmar
          }
        >
          <div className="p-5">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-semibold text-gray-800">
                  Reatribuir avaliador
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Orçamento Nº{" "}
                  {orcamento.id}
                </p>
              </div>


              <button
                type="button"
                onClick={
                  onFechar
                }
                disabled={
                  submetendo
                }
                title="Fechar"
                className="p-1 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors focus:outline-none focus:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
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


            {erro && (
              <div className="mb-5 bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
                <p className="text-sm font-medium text-red-700">
                  {erro}
                </p>
              </div>
            )}


            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                    Avaliador atual
                  </span>

                  <div className="w-full px-3 py-2 border border-gray-300 rounded bg-gray-100 text-sm text-gray-700">
                    {
                      orcamento
                        .avaliador_responsavel_nome ||
                      "-"
                    }
                  </div>
                </div>


                <div>
                  <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                    Data atual da avaliação
                  </span>

                  <div className="w-full px-3 py-2 border border-gray-300 rounded bg-gray-100 text-sm text-gray-700">
                    {formatarData(
                      orcamento
                        .data_avaliacao
                    )}
                  </div>
                </div>
              </div>


              <div>
                <label
                  htmlFor="avaliador-novo"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Novo avaliador{" "}
                  <span className="text-red-600">
                    *
                  </span>
                </label>

                <select
                  id="avaliador-novo"
                  value={
                    avaliadorNovo
                  }
                  onChange={(event) => {
                    setAvaliadorNovo(
                      event.target.value
                    );

                    setErro(
                      null
                    );
                  }}
                  disabled={
                    submetendo
                  }
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                >
                  <option value="">
                    Selecione...
                  </option>

                  {avaliadoresDisponiveis.map(
                    (avaliador) => (
                      <option
                        key={
                          avaliador.id
                        }
                        value={
                          avaliador.id
                        }
                      >
                        {
                          avaliador.nome
                        }
                      </option>
                    )
                  )}
                </select>

                {avaliadoresDisponiveis.length ===
                  0 && (
                  <p className="mt-1 text-xs text-gray-500">
                    Nenhum outro avaliador elegível está disponível.
                  </p>
                )}
              </div>


              <div>
                <label
                  htmlFor="nova-data-avaliacao"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Nova data da avaliação

                  {novaDataObrigatoria && (
                    <span className="text-red-600">
                      {" "}*
                    </span>
                  )}
                </label>

                <input
                  id="nova-data-avaliacao"
                  type="date"
                  value={
                    novaDataAvaliacao
                  }
                  min={
                    dataAtual
                  }
                  onChange={(event) => {
                    setNovaDataAvaliacao(
                      event.target.value
                    );

                    setErro(
                      null
                    );
                  }}
                  disabled={
                    submetendo
                  }
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                />

                {!novaDataObrigatoria ? (
                  <p className="mt-1 text-xs text-gray-500">
                    Deixe em branco para manter a data atual de{" "}
                    {formatarData(
                      dataAvaliacaoAtual
                    )}.
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-amber-700">
                    A data atual não pode ser mantida. Informe uma nova data válida.
                  </p>
                )}
              </div>


              <div>
                <label
                  htmlFor="motivo-reatribuicao"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Motivo da reatribuição{" "}
                  <span className="text-red-600">
                    *
                  </span>
                </label>

                <textarea
                  id="motivo-reatribuicao"
                  value={
                    motivo
                  }
                  onChange={(event) => {
                    setMotivo(
                      event.target.value
                    );

                    setErro(
                      null
                    );
                  }}
                  maxLength={
                    500
                  }
                  rows={
                    4
                  }
                  disabled={
                    submetendo
                  }
                  placeholder="Informe o motivo da troca do avaliador responsável."
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm resize-y focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                />

                <div className="flex justify-end mt-1">
                  <span className="text-xs text-gray-500">
                    {
                      motivo.length
                    }
                    /500
                  </span>
                </div>
              </div>
            </div>
          </div>


          <div className="flex justify-end gap-2 px-5 py-4 bg-gray-50 border-t border-gray-200">
            <button
              type="button"
              onClick={
                onFechar
              }
              disabled={
                submetendo
              }
              className="px-4 py-2 border border-gray-300 bg-gray-200 text-gray-600 rounded hover:bg-gray-300 transition-colors text-sm font-medium outline-none focus:bg-gray-300 focus:ring-2 focus:ring-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancelar
            </button>


            <button
              type="submit"
              disabled={
                submetendo ||
                avaliadoresDisponiveis.length ===
                  0
              }
              className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors text-sm font-medium outline-none focus:bg-purple-700 focus:ring-2 focus:ring-purple-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submetendo
                ? "Reatribuindo..."
                : "Reatribuir"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}