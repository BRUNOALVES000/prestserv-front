import React, {
  useEffect,
  useState,
} from "react";

import {
  obterMensagemErroOrcamento,
} from "../../utils/orcamentoAcoes";


const MOTIVO_REPROVACAO_LABEL = {
  PRECO: "Preço",
  PRAZO: "Prazo",
  CONCORRENTE: "Concorrente",
  DESISTENCIA: "Desistência",
  OUTRO: "Outro",
};


const MODOS_VALIDOS = [
  "ESCOLHER",
  "APROVAR",
  "REPROVAR",
];


export default function ModalDecisaoOrcamento({
  estaAberto,
  onFechar,
  onConfirmar,
  orcamento = null,
  modoInicial = "ESCOLHER",
}) {
  const [
    modo,
    setModo,
  ] = useState(
    modoInicial
  );

  const [
    motivoReprovacao,
    setMotivoReprovacao,
  ] = useState("");

  const [
    descricaoMotivoReprovacao,
    setDescricaoMotivoReprovacao,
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


    const novoModo =
      MODOS_VALIDOS.includes(
        modoInicial
      )
        ? modoInicial
        : "ESCOLHER";


    setModo(
      novoModo
    );

    setMotivoReprovacao(
      ""
    );

    setDescricaoMotivoReprovacao(
      ""
    );

    setErro(
      null
    );

    setSubmetendo(
      false
    );
  }, [
    estaAberto,
    modoInicial,
    orcamento?.id,
  ]);


  useEffect(() => {
    if (!estaAberto) {
      return;
    }


    function fecharComEscape(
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


    document.addEventListener(
      "keydown",
      fecharComEscape
    );


    return () => {
      document.removeEventListener(
        "keydown",
        fecharComEscape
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


  const iniciouEscolhendo =
    modoInicial ===
    "ESCOLHER";


  const estaVencido =
    Boolean(
      orcamento.esta_vencido
    );


  const statusValido =
    orcamento.status ===
    "AGUARDANDO_APROVACAO";


  const decisaoBloqueada =
    estaVencido ||
    !statusValido;


  function selecionarModo(
    novoModo
  ) {
    setModo(
      novoModo
    );

    setErro(
      null
    );
  }


  function voltarParaEscolha() {
    setModo(
      "ESCOLHER"
    );

    setMotivoReprovacao(
      ""
    );

    setDescricaoMotivoReprovacao(
      ""
    );

    setErro(
      null
    );
  }


  async function confirmarAprovacao() {
    if (
      decisaoBloqueada
    ) {
      return;
    }


    try {
      setErro(
        null
      );

      setSubmetendo(
        true
      );


      await onConfirmar({
        tipo:
          "APROVAR",
      });


      onFechar();
    } catch (error) {
      console.error(
        "Erro ao aprovar orçamento:",
        error
      );


      setErro(
        obterMensagemErroOrcamento(
          error,
          "Não foi possível aprovar o orçamento."
        )
      );
    } finally {
      setSubmetendo(
        false
      );
    }
  }


  async function confirmarReprovacao() {
    setErro(
      null
    );


    if (
      !motivoReprovacao
    ) {
      setErro(
        "Informe o motivo da reprovação."
      );

      return;
    }


    if (
      motivoReprovacao ===
        "OUTRO" &&
      !descricaoMotivoReprovacao.trim()
    ) {
      setErro(
        "Descreva o motivo da reprovação quando a opção Outro for selecionada."
      );

      return;
    }


    if (
      descricaoMotivoReprovacao
        .trim()
        .length > 500
    ) {
      setErro(
        "A descrição do motivo da reprovação deve possuir no máximo 500 caracteres."
      );

      return;
    }


    if (
      decisaoBloqueada
    ) {
      return;
    }


    try {
      setSubmetendo(
        true
      );


      await onConfirmar({
        tipo:
          "REPROVAR",

        dados: {
          motivo_reprovacao:
            motivoReprovacao,

          descricao_motivo_reprovacao:
            descricaoMotivoReprovacao
              .trim(),
        },
      });


      onFechar();
    } catch (error) {
      console.error(
        "Erro ao reprovar orçamento:",
        error
      );


      setErro(
        obterMensagemErroOrcamento(
          error,
          "Não foi possível reprovar o orçamento."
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
        <div className="p-5">
          {/* Cabeçalho */}
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                {modo === "APROVAR"
                  ? "Aprovar orçamento"
                  : modo === "REPROVAR"
                    ? "Reprovar orçamento"
                    : "Registrar decisão"}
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


          {estaVencido && (
            <div className="mb-4 bg-red-50 border-l-4 border-red-500 p-3 rounded">
              <p className="text-sm font-medium text-red-700">
                Este orçamento está vencido e não pode receber uma decisão.
              </p>
            </div>
          )}


          {/* ESCOLHER */}
          {modo ===
            "ESCOLHER" && (
            <div>
              <p className="text-sm text-gray-700 mb-4">
                Selecione a decisão do cliente para este orçamento.
              </p>


              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    selecionarModo(
                      "APROVAR"
                    )
                  }
                  disabled={
                    decisaoBloqueada
                  }
                  className="p-4 border border-green-300 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Aprovar
                </button>


                <button
                  type="button"
                  onClick={() =>
                    selecionarModo(
                      "REPROVAR"
                    )
                  }
                  disabled={
                    decisaoBloqueada
                  }
                  className="p-4 border border-red-300 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Reprovar
                </button>
              </div>
            </div>
          )}


          {/* APROVAR */}
          {modo ===
            "APROVAR" && (
            <div>
              <div className="border border-green-300 bg-green-50 rounded-lg p-4">
                <p className="text-sm text-gray-800">
                  Confirma a aprovação do orçamento Nº{" "}
                  <span className="font-semibold">
                    {orcamento.id}
                  </span>
                  ?
                </p>

                <p className="text-sm text-gray-600 mt-2">
                  Após a confirmação, o orçamento será marcado como aprovado.
                </p>
              </div>
            </div>
          )}


          {/* REPROVAR */}
          {modo ===
            "REPROVAR" && (
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="motivo_reprovacao"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  <span className="text-red-500">
                    *{" "}
                  </span>

                  Motivo da reprovação
                </label>

                <select
                  id="motivo_reprovacao"
                  value={
                    motivoReprovacao
                  }
                  disabled={
                    submetendo ||
                    decisaoBloqueada
                  }
                  onChange={(event) => {
                    const novoMotivo =
                      event.target.value;


                    setMotivoReprovacao(
                      novoMotivo
                    );


                    if (
                      novoMotivo !==
                      "OUTRO"
                    ) {
                      setDescricaoMotivoReprovacao(
                        ""
                      );
                    }


                    setErro(
                      null
                    );
                  }}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                >
                  <option value="">
                    Selecione
                  </option>

                  {Object.entries(
                    MOTIVO_REPROVACAO_LABEL
                  ).map(
                    ([
                      valor,
                      label,
                    ]) => (
                      <option
                        key={
                          valor
                        }
                        value={
                          valor
                        }
                      >
                        {label}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label
                  htmlFor="descricao_motivo_reprovacao"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  {motivoReprovacao === "OUTRO" && (
                    <span className="text-red-500">*{" "}</span>
                  )}
                  Descrição do motivo
                </label>

                <textarea
                  id="descricao_motivo_reprovacao"
                  value={
                    descricaoMotivoReprovacao
                  }
                  maxLength={
                    500
                  }
                  rows={
                    4
                  }
                  disabled={
                    submetendo ||
                    decisaoBloqueada
                  }
                  onChange={(event) => {
                    setDescricaoMotivoReprovacao(
                      event.target.value
                    );

                    setErro(
                      null
                    );
                  }}
                  placeholder="Descreva o motivo da reprovação"
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm resize-y outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                />

                <div className="flex justify-end mt-1">
                  <span className="text-xs text-gray-500">
                    {
                      descricaoMotivoReprovacao.length
                    }
                    /500
                  </span>
                </div>
              </div>
            </div>
          )}


          {erro && (
            <div className="mt-4 bg-red-50 border-l-4 border-red-500 p-3 rounded">
              <p className="text-sm font-medium text-red-700">
                {erro}
              </p>
            </div>
          )}


          {/* Rodapé */}
          <div className="flex justify-end gap-2 mt-5 pt-4 border-t border-gray-300">
            {modo ===
              "ESCOLHER" ? (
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
            ) : (
              <>
                {iniciouEscolhendo && (
                  <button
                    type="button"
                    onClick={
                      voltarParaEscolha
                    }
                    disabled={
                      submetendo
                    }
                    className="px-4 py-2 border border-gray-300 bg-gray-200 text-gray-600 rounded hover:bg-gray-300 transition-colors text-sm font-medium outline-none focus:bg-gray-300 focus:ring-2 focus:ring-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Voltar
                  </button>
                )}


                {!iniciouEscolhendo && (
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
                )}


                {modo ===
                  "APROVAR" && (
                  <button
                    type="button"
                    onClick={
                      confirmarAprovacao
                    }
                    disabled={
                      submetendo ||
                      decisaoBloqueada
                    }
                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium outline-none focus:bg-green-700 focus:ring-2 focus:ring-green-500"
                  >
                    {submetendo
                      ? "Aprovando..."
                      : "Aprovar"}
                  </button>
                )}


                {modo ===
                  "REPROVAR" && (
                  <button
                    type="button"
                    onClick={
                      confirmarReprovacao
                    }
                    disabled={
                      submetendo ||
                      decisaoBloqueada
                    }
                    className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium outline-none focus:bg-red-700 focus:ring-2 focus:ring-red-500"
                  >
                    {submetendo
                      ? "Registrando..."
                      : "Registrar reprovação"}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}