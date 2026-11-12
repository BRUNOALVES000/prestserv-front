import React, { useEffect, useMemo, useState } from "react";

import {
  TIPO_PRECO_SERVICO,
  TIPO_PRECO_SERVICO_LABEL,
  UNIDADE_MEDIDA_SERVICO_LABEL,
} from "../../constants/servicos";


function formatarTipoPreco(tipoPreco) {
  return (
    TIPO_PRECO_SERVICO_LABEL[tipoPreco] ||
    tipoPreco ||
    "-"
  );
}


function formatarUnidadeMedida(unidadeMedida) {
  if (!unidadeMedida) {
    return "-";
  }

  return (
    UNIDADE_MEDIDA_SERVICO_LABEL[
      unidadeMedida
    ] ||
    unidadeMedida
  );
}


function formatarPreco(valor) {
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

  return valorNumerico.toLocaleString(
    "pt-BR",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  );
}


function obterNomeServico(itemOuServico) {
  return (
    itemOuServico?.nome_servico ||
    itemOuServico?.nome ||
    ""
  );
}


function obterDescricaoServico(
  itemOuServico
) {
  return (
    itemOuServico?.descricao_servico ||
    itemOuServico?.descricao ||
    ""
  );
}


function obterPrecoServico(
  itemOuServico
) {
  if (
    itemOuServico?.preco_unitario !==
      undefined &&
    itemOuServico?.preco_unitario !==
      null
  ) {
    return itemOuServico.preco_unitario;
  }

  return itemOuServico?.preco ?? null;
}


export default function ItemOrcamentoModal({
  estaAberto,
  onFechar,
  onConfirmar,
  item = null,
  servicos = [],
  itensAtuais = [],
}) {
  const modoEdicao = Boolean(item);

  const [
    servicoSelecionadoId,
    setServicoSelecionadoId,
  ] = useState("");

  const [
    quantidade,
    setQuantidade,
  ] = useState("");

  const [
    erro,
    setErro,
  ] = useState(null);


  /*
   * Reinicia os campos ao abrir o modal e ao trocar de item com ele
   * aberto. A comparação com a abertura anterior é feita durante a
   * renderização, e não num efeito, para não renderizar duas vezes.
   */
  const [
    aberturaAnterior,
    setAberturaAnterior,
  ] = useState({
    estaAberto: false,
    item: null,
  });

  if (
    aberturaAnterior.estaAberto !== estaAberto ||
    aberturaAnterior.item !== item
  ) {
    setAberturaAnterior({ estaAberto, item });

    if (estaAberto) {
      reiniciarCampos();
    }
  }

  function reiniciarCampos() {
    setErro(null);

    if (item) {
      setServicoSelecionadoId(
        String(item.servico || "")
      );

      setQuantidade(
        item.quantidade ?? ""
      );

      return;
    }

    setServicoSelecionadoId("");
    setQuantidade("");
  }


  useEffect(() => {
    if (!estaAberto) {
      return;
    }

    function fecharComEscape(event) {
      if (event.key === "Escape") {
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
    onFechar,
  ]);


  const servicosJaUtilizados =
    useMemo(() => {
      return new Set(
        itensAtuais
          .map((itemAtual) =>
            String(
              itemAtual?.servico || ""
            )
          )
          .filter(Boolean)
      );
    }, [itensAtuais]);


  const servicosDisponiveis =
    useMemo(() => {
      if (modoEdicao) {
        return servicos;
      }

      return servicos.filter(
        (servico) =>
          !servicosJaUtilizados.has(
            String(servico.id)
          )
      );
    }, [
      servicos,
      servicosJaUtilizados,
      modoEdicao,
    ]);


  const servicoSelecionado =
    useMemo(() => {
      /*
       * Em edição usamos o próprio item
       * do orçamento, porque ele contém
       * os snapshots já gravados.
       */
      if (modoEdicao) {
        return item;
      }

      return (
        servicosDisponiveis.find(
          (servico) =>
            String(servico.id) ===
            String(
              servicoSelecionadoId
            )
        ) || null
      );
    }, [
      modoEdicao,
      item,
      servicosDisponiveis,
      servicoSelecionadoId,
    ]);


  const tipoPreco =
    servicoSelecionado?.tipo_preco ||
    "";

  const servicoFixo =
    tipoPreco ===
    TIPO_PRECO_SERVICO.FIXO;

  const servicoAvaliacao =
    tipoPreco ===
    TIPO_PRECO_SERVICO.AVALIACAO;

  /*
   * Um item AVALIACAO que já pertence
   * ao orçamento não possui nenhum campo
   * editável durante a definição técnica.
   */
  const modoSomenteLeitura =
    modoEdicao &&
    servicoAvaliacao;


  function selecionarServico(event) {
    const novoServicoId =
      event.target.value;

    setServicoSelecionadoId(
      novoServicoId
    );

    /*
     * A quantidade pertence ao serviço
     * selecionado. Ao trocar a seleção,
     * limpamos o valor anterior.
     */
    setQuantidade("");
    setErro(null);
  }


  function validarQuantidade() {
    if (!servicoFixo) {
      return true;
    }

    if (
      quantidade === "" ||
      quantidade === null ||
      quantidade === undefined
    ) {
      setErro(
        "Informe a quantidade do item."
      );

      return false;
    }

    const quantidadeNumerica =
      Number(quantidade);

    if (
      Number.isNaN(
        quantidadeNumerica
      ) ||
      quantidadeNumerica <= 0
    ) {
      setErro(
        "A quantidade deve ser maior que zero."
      );

      return false;
    }

    /*
     * Para serviços contabilizados por
     * unidade não permitimos quantidade
     * fracionada.
     */
    if (
      servicoSelecionado
        ?.unidade_medida ===
        "UNIDADE" &&
      !Number.isInteger(
        quantidadeNumerica
      )
    ) {
      setErro(
        "A quantidade deve ser inteira para serviços contabilizados por unidade."
      );

      return false;
    }

    return true;
  }


  function confirmar() {
    setErro(null);

    if (!servicoSelecionado) {
      setErro(
        "Selecione um serviço."
      );

      return;
    }

    if (!validarQuantidade()) {
      return;
    }

    /*
     * Item existente:
     * preservamos seus snapshots.
     *
     * Item novo:
     * transformamos os dados do catálogo
     * para o formato usado no estado local
     * da composição do orçamento.
     */
    const itemNormalizado =
      modoEdicao
        ? {
            ...item,

            quantidade:
              servicoFixo
                ? quantidade
                : null,
          }
        : {
            servico:
              servicoSelecionado.id,

            nome_servico:
              servicoSelecionado.nome,

            descricao_servico:
              servicoSelecionado
                .descricao ||
              "",

            tipo_preco:
              servicoSelecionado
                .tipo_preco,

            unidade_medida:
              servicoFixo
                ? servicoSelecionado
                    .unidade_medida
                : null,

            quantidade:
              servicoFixo
                ? quantidade
                : null,

            preco_unitario:
              servicoFixo
                ? servicoSelecionado
                    .preco
                : null,

            parecer_tecnico: "",
            descricao_valor_zero: "",
          };

    onConfirmar(
      itemNormalizado
    );
  }


  if (!estaAberto) {
    return null;
  }


  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (
          event.target ===
          event.currentTarget
        ) {
          onFechar();
        }
      }}
    >
      <div className="w-full max-w-2xl max-h-[90vh] md:ml-64 rounded-lg bg-white shadow-xl relative flex flex-col overflow-hidden">
        <div className="p-4 overflow-y-auto">
          {/* Cabeçalho */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">
              {modoSomenteLeitura
                ? "Detalhes do item"
                : modoEdicao
                ? "Editar item"
                : "Adicionar item"}
            </h2>

            <button
              type="button"
              onClick={onFechar}
              title="Fechar"
              className="p-1 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors focus:outline-none focus:bg-gray-100"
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


          {/* Erro local */}
          {erro && (
            <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded-md shadow-sm mb-4">
              <p className="text-sm font-medium text-red-700">
                {erro}
              </p>
            </div>
          )}


          <div className="space-y-4 border border-gray-300 rounded p-4 bg-gray-50">
            {/* Serviço */}
            <div>
              <label className="block text-sm font-medium mb-1">
                {!modoEdicao && (
                  <span className="text-red-500">
                    *{" "}
                  </span>
                )}
                Serviço
              </label>

              {modoEdicao ? (
                <input
                  type="text"
                  readOnly
                  value={
                    obterNomeServico(
                      servicoSelecionado
                    )
                  }
                  className="w-full border border-gray-200 bg-gray-100 text-gray-600 shadow-sm rounded px-3 py-2 text-sm outline-none cursor-not-allowed"
                />
              ) : (
                <select
                  value={
                    servicoSelecionadoId
                  }
                  onChange={
                    selecionarServico
                  }
                  className="w-full border border-gray-300 bg-white shadow-sm rounded px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-400"
                >
                  <option
                    value=""
                    disabled
                  >
                    Selecione
                  </option>

                  {servicosDisponiveis.map(
                    (servico) => (
                      <option
                        key={
                          servico.id
                        }
                        value={
                          servico.id
                        }
                      >
                        {
                          servico.nome
                        }
                      </option>
                    )
                  )}
                </select>
              )}

              {!modoEdicao &&
                servicosDisponiveis.length ===
                  0 && (
                  <p className="text-xs text-gray-500 mt-1">
                    Não há outros serviços disponíveis para adicionar.
                  </p>
                )}
            </div>


            {servicoSelecionado && (
              <>
                {/* Tipo */}
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Tipo
                  </label>

                  <input
                    type="text"
                    readOnly
                    value={formatarTipoPreco(
                      tipoPreco
                    )}
                    className="w-full border border-gray-200 bg-gray-100 text-gray-600 shadow-sm rounded px-3 py-2 text-sm outline-none cursor-not-allowed"
                  />
                </div>


                {/* Descrição */}
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Descrição
                  </label>

                  <textarea
                    readOnly
                    rows={3}
                    value={
                      obterDescricaoServico(
                        servicoSelecionado
                      )
                    }
                    className="w-full border border-gray-200 bg-gray-100 text-gray-600 shadow-sm rounded px-3 py-2 text-sm outline-none resize-none cursor-not-allowed"
                  />
                </div>


                {/* Serviço FIXO */}
                {servicoFixo && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Unidade */}
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Unidade
                        </label>

                        <input
                          type="text"
                          readOnly
                          value={formatarUnidadeMedida(
                            servicoSelecionado
                              .unidade_medida
                          )}
                          className="w-full border border-gray-200 bg-gray-100 text-gray-600 shadow-sm rounded px-3 py-2 text-sm outline-none cursor-not-allowed"
                        />
                      </div>


                      {/* Preço */}
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Preço unitário (R$)
                        </label>

                        <input
                          type="text"
                          readOnly
                          value={formatarPreco(
                            obterPrecoServico(
                              servicoSelecionado
                            )
                          )}
                          className="w-full border border-gray-200 bg-gray-100 text-gray-600 shadow-sm rounded px-3 py-2 text-sm outline-none cursor-not-allowed"
                        />
                      </div>
                    </div>


                    {/* Quantidade */}
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        <span className="text-red-500">
                          *{" "}
                        </span>
                        Quantidade
                      </label>

                      <input
                        type="number"
                        min={
                          servicoSelecionado
                            .unidade_medida ===
                          "UNIDADE"
                            ? "1"
                            : "0.01"
                        }
                        step={
                          servicoSelecionado
                            .unidade_medida ===
                          "UNIDADE"
                            ? "1"
                            : "0.01"
                        }
                        value={quantidade}
                        onChange={(
                          event
                        ) => {
                          setQuantidade(
                            event.target
                              .value
                          );

                          setErro(null);
                        }}
                        className="w-full border border-gray-300 bg-white shadow-sm rounded px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-400"
                      />
                    </div>
                  </>
                )}


                {/* Serviço por AVALIAÇÃO */}
                {servicoAvaliacao && (
                  <p className="text-xs text-gray-500">
                    Quantidade e preço serão definidos na etapa de precificação.
                  </p>
                )}
              </>
            )}
          </div>


          {/* Botões */}
          <div className="flex justify-end gap-2 mt-4">
            {modoSomenteLeitura ? (
              /*
               * AVALIACAO existente:
               * não há nada editável nesta etapa.
               */
              <button
                type="button"
                onClick={onFechar}
                className="px-4 py-2 border border-gray-300 bg-gray-200 text-gray-600 rounded hover:bg-gray-300 transition-colors text-sm font-medium outline-none focus:bg-gray-300 focus:ring-2 focus:ring-gray-200"
              >
                Voltar
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onFechar}
                  className="px-4 py-2 border border-gray-300 bg-gray-200 text-gray-500 rounded hover:bg-gray-300 transition-colors text-sm font-medium outline-none focus:bg-gray-300 focus:ring-2 focus:ring-gray-200"
                >
                  Cancelar
                </button>

                <button
                  type="button"
                  onClick={confirmar}
                  disabled={
                    !servicoSelecionado
                  }
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium outline-none focus:bg-blue-700 focus:ring-2 focus:ring-blue-500"
                >
                  {modoEdicao
                    ? "Confirmar alteração"
                    : "Adicionar"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}