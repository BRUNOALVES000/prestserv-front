import React, {
  useEffect,
  useState,
} from "react";


const MOTIVOS_RASCUNHO = [
  {
    value: "AGUARDANDO_INFORMACOES",
    label: "Aguardando informações",
  },
  {
    value: "PESQUISA",
    label: "Pesquisa",
  },
  {
    value: "ANALISE",
    label: "Análise",
  },
  {
    value: "MONTAGEM_PROPOSTA",
    label: "Montagem da proposta",
  },
  {
    value: "OUTRO",
    label: "Outro",
  },
];


function ConteudoModalRascunho({
  onFechar,
  onConfirmar,
  motivoInicial,
  descricaoInicial,
  salvando,
}) {
  const [motivo, setMotivo] = useState(motivoInicial || "");

  const [descricao, setDescricao] = useState(descricaoInicial || "");

  const [
    erro,
    setErro,
  ] = useState(null);


  /*
   * Permite fechar o modal com Escape.
   */
  useEffect(() => {
    function fecharComEscape(
      event
    ) {
      if (
        event.key === "Escape" &&
        !salvando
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
  }, [onFechar, salvando]);


  function selecionarMotivo(
    novoMotivo
  ) {
    setMotivo(
      novoMotivo
    );

    setErro(null);

    /*
     * A descrição possui significado
     * específico quando o motivo é OUTRO.
     *
     * Se o usuário mudar de OUTRO para
     * outro motivo, removemos o texto
     * anteriormente informado.
     */
    if (
      novoMotivo !==
      "OUTRO"
    ) {
      setDescricao("");
    }
  }


  function confirmar() {
    setErro(null);

    if (!motivo) {
      setErro(
        "Selecione uma justificativa."
      );

      return;
    }

    const descricaoNormalizada =
      descricao.trim();

    if (
      motivo === "OUTRO" &&
      !descricaoNormalizada
    ) {
      setErro(
        "Informe a descrição quando a justificativa for Outro."
      );

      return;
    }

    onConfirmar({
      motivo_rascunho:
        motivo,

      descricao_motivo_rascunho:
        motivo === "OUTRO"
          ? descricaoNormalizada
          : "",
    });
  }


  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(
        event
      ) => {
        if (
          event.target ===
            event.currentTarget &&
          !salvando
        ) {
          onFechar();
        }
      }}
    >
      <div className="w-full max-w-2xl max-h-[90vh] md:ml-64 bg-white rounded-lg shadow-xl overflow-hidden">
        <div className="p-5 overflow-y-auto">
          {/* Cabeçalho */}
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex items-start gap-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="size-6 text-yellow-500 shrink-0 mt-0.5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
                />
              </svg>

              <div>
                <h2 className="text-lg font-semibold text-gray-800">
                  Orçamento incompleto
                </h2>

                <p className="text-sm text-gray-600 mt-1">
                  Existem dados obrigatórios para a conclusão do orçamento que ainda não foram preenchidos.
                </p>
              </div>
            </div>


            <button
              type="button"
              onClick={
                onFechar
              }
              disabled={
                salvando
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


          <div className="border border-gray-300 rounded-lg bg-gray-50 p-4">
            <p className="text-sm font-semibold text-gray-800 mb-4">
              Deseja salvar o orçamento como rascunho?
            </p>


            {/* Justificativa */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <span className="text-red-500">
                  *{" "}
                </span>
                Justificativa
              </label>


              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {MOTIVOS_RASCUNHO.map(
                  (opcao) => (
                    <label
                      key={
                        opcao.value
                      }
                      className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="motivo_rascunho"
                        value={
                          opcao.value
                        }
                        checked={
                          motivo ===
                          opcao.value
                        }
                        onChange={() =>
                          selecionarMotivo(
                            opcao.value
                          )
                        }
                        disabled={
                          salvando
                        }
                        className="cursor-pointer disabled:cursor-not-allowed"
                      />

                      <span>
                        {
                          opcao.label
                        }
                      </span>
                    </label>
                  )
                )}
              </div>
            </div>


            {/* Descrição para OUTRO */}
            {motivo ===
              "OUTRO" && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <span className="text-red-500">
                    *{" "}
                  </span>
                  Descrição
                </label>

                <textarea
                  rows={3}
                  maxLength={500}
                  value={
                    descricao
                  }
                  onChange={(
                    event
                  ) => {
                    setDescricao(
                      event.target
                        .value
                    );

                    setErro(null);
                  }}
                  disabled={
                    salvando
                  }
                  placeholder="Informe o motivo para manter o orçamento como rascunho..."
                  className="w-full border border-gray-300 bg-white shadow-sm rounded px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-400 resize-y disabled:bg-gray-100 disabled:cursor-not-allowed"
                />

                <p className="text-xs text-gray-500 mt-1">
                  Máximo de 500 caracteres.
                </p>
              </div>
            )}


            {/* Erro local */}
            {erro && (
              <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded-md shadow-sm mt-4">
                <p className="text-sm font-medium text-red-700">
                  {erro}
                </p>
              </div>
            )}
          </div>


          {/* Botões */}
          <div className="flex justify-end gap-2 mt-4">
            <button
              type="button"
              onClick={
                onFechar
              }
              disabled={
                salvando
              }
              className="px-4 py-2 border border-gray-300 bg-gray-200 text-gray-600 rounded hover:bg-gray-300 transition-colors text-sm font-medium outline-none focus:bg-gray-300 focus:ring-2 focus:ring-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Voltar
            </button>

            <button
              type="button"
              onClick={
                confirmar
              }
              disabled={
                salvando
              }
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium outline-none focus:bg-blue-700 focus:ring-2 focus:ring-blue-500"
            >
              {salvando
                ? "Salvando..."
                : "Salvar rascunho"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


/*
 * Montado só com o modal aberto: cada abertura começa sem erro e com a
 * justificativa que está no formulário, vazia na criação, a gravada na
 * edição de um rascunho ou a informada antes de um erro ao salvar.
 */
export function ModalRascunho({
  estaAberto,
  onFechar,
  onConfirmar,
  motivoInicial = "",
  descricaoInicial = "",
  salvando = false,
}) {
  if (!estaAberto) {
    return null;
  }

  return (
    <ConteudoModalRascunho
      onFechar={onFechar}
      onConfirmar={onConfirmar}
      motivoInicial={motivoInicial}
      descricaoInicial={descricaoInicial}
      salvando={salvando}
    />
  );
}