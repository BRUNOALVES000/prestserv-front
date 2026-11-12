import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  SelectPesquisa,
} from "../SelectPesquisa";

import {
  TIPO_PRECO_SERVICO,
  TIPO_PRECO_SERVICO_LABEL,
  UNIDADE_MEDIDA_SERVICO_LABEL,
} from "../../constants/servicos";


const UNIDADE_MEDIDA_PRECIFICACAO_LABEL = {
  UNIDADE:
    "Unidade",

  METRO:
    "Metro",

  METRO_QUADRADO:
    "Metro quadrado",

  QUILOMETRO:
    "Quilômetro",

  HORA:
    "Hora",

  DIA:
    "Dia",

  SERVICO_COMPLETO:
    "Serviço completo",
};


/*
 * Lista do select de serviços: altura máxima de antes, altura a partir da
 * qual ela abre embaixo mesmo com mais espaço em cima, e a folga até a
 * borda do modal (margem, borda da lista e um respiro).
 */
const ALTURA_MAXIMA_LISTA_SERVICOS = 300;

const ALTURA_MINIMA_LISTA_ABAIXO = 160;

const FOLGA_LISTA_SERVICOS = 14;


/*
 * Texto só de leitura mostrado inteiro, sem rolagem interna, com as quebras
 * de linha, no visual dos campos bloqueados. A altura mínima é a de um
 * campo de uma linha.
 */
const CLASSE_TEXTO_LEITURA =
  "w-full min-h-[38px] border border-gray-200 bg-gray-100 text-gray-600 shadow-sm rounded px-3 py-2 text-sm whitespace-pre-wrap break-words cursor-not-allowed";


const UNIDADES_AVALIACAO = [
  "UNIDADE",
  "METRO",
  "METRO_QUADRADO",
  "QUILOMETRO",
  "HORA",
  "DIA",
  "SERVICO_COMPLETO",
];


function formatarTipoPreco(
  tipoPreco
) {
  return (
    TIPO_PRECO_SERVICO_LABEL[
      tipoPreco
    ] ||
    tipoPreco ||
    "-"
  );
}


function formatarUnidadeMedida(
  unidadeMedida
) {
  if (!unidadeMedida) {
    return "-";
  }

  return (
    UNIDADE_MEDIDA_PRECIFICACAO_LABEL[
      unidadeMedida
    ] ||
    UNIDADE_MEDIDA_SERVICO_LABEL[
      unidadeMedida
    ] ||
    unidadeMedida
  );
}


function formatarValor(
  valor
) {
  if (
    valor === null ||
    valor === undefined ||
    valor === ""
  ) {
    return "";
  }

  const numero =
    Number(
      valor
    );

  if (
    Number.isNaN(
      numero
    )
  ) {
    return "";
  }

  return numero.toLocaleString(
    "pt-BR",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  );
}


function obterNomeServico(
  itemOuServico
) {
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


function obterPrecoFixo(
  itemOuServico
) {
  if (
    itemOuServico?.preco_unitario !==
      undefined &&
    itemOuServico?.preco_unitario !==
      null
  ) {
    return (
      itemOuServico
        .preco_unitario
    );
  }

  return (
    itemOuServico?.preco ??
    null
  );
}


function validarQuantidade(
  quantidade,
  unidadeMedida
) {
  if (
    quantidade === "" ||
    quantidade === null ||
    quantidade === undefined
  ) {
    return (
      "Informe a quantidade."
    );
  }


  const numero =
    Number(
      quantidade
    );


  if (
    Number.isNaN(
      numero
    ) ||
    numero <= 0
  ) {
    return (
      "A quantidade deve ser maior que zero."
    );
  }


  if (
    unidadeMedida ===
      "UNIDADE" &&
    !Number.isInteger(
      numero
    )
  ) {
    return (
      "A quantidade deve ser inteira para itens contabilizados por unidade."
    );
  }


  if (
    unidadeMedida ===
      "SERVICO_COMPLETO" &&
    numero !== 1
  ) {
    return (
      "Itens definidos como serviço completo devem possuir quantidade igual a 1."
    );
  }


  return null;
}


export default function ModalPrecificacao({
  estaAberto,
  onFechar,
  onConfirmar,
  item = null,
  servicos = [],
  itensAtuais = [],
}) {
  const itemAvaliacao =
    item?.tipo_preco ===
    TIPO_PRECO_SERVICO.AVALIACAO;

  const itemFixo =
    item?.tipo_preco ===
    TIPO_PRECO_SERVICO.FIXO;

  const novoFixo =
    !item;


  const [
    servicoSelecionadoId,
    setServicoSelecionadoId,
  ] = useState("");

  const [
    descricaoComercial,
    setDescricaoComercial,
  ] = useState("");

  const [
    unidadeMedida,
    setUnidadeMedida,
  ] = useState("");

  const [
    quantidade,
    setQuantidade,
  ] = useState("");

  const [
    precoUnitario,
    setPrecoUnitario,
  ] = useState("");

  const [
    descricaoValorZero,
    setDescricaoValorZero,
  ] = useState("");

  const [
    erro,
    setErro,
  ] = useState(null);

  const [
    posicaoListaServicos,
    setPosicaoListaServicos,
  ] = useState({
    placement: "bottom",
    maxHeight: ALTURA_MAXIMA_LISTA_SERVICOS,
  });

  const caixaModalRef =
    useRef(null);

  const seletorServicoRef =
    useRef(null);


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
    aberturaAnterior.estaAberto !==
      estaAberto ||
    aberturaAnterior.item !==
      item
  ) {
    setAberturaAnterior({
      estaAberto,
      item,
    });

    if (estaAberto) {
      reiniciarCampos();
    }
  }


  function reiniciarCampos() {
    setErro(
      null
    );


    if (itemAvaliacao) {
      setServicoSelecionadoId(
        ""
      );

      setDescricaoComercial(
        item
          ?.descricao_comercial ||
        ""
      );

      setUnidadeMedida(
        item
          ?.unidade_medida ||
        ""
      );

      setQuantidade(
        item
          ?.quantidade ??
        ""
      );

      setPrecoUnitario(
        item
          ?.preco_unitario ??
        ""
      );

      setDescricaoValorZero(
        item
          ?.descricao_valor_zero ||
        ""
      );

      return;
    }


    if (itemFixo) {
      setServicoSelecionadoId(
        ""
      );

      setDescricaoComercial(
        ""
      );

      setUnidadeMedida(
        ""
      );

      setQuantidade(
        item
          ?.quantidade ??
        ""
      );

      setPrecoUnitario(
        ""
      );

      setDescricaoValorZero(
        ""
      );

      return;
    }


    setServicoSelecionadoId(
      ""
    );

    setDescricaoComercial(
      ""
    );

    setUnidadeMedida(
      ""
    );

    setQuantidade(
      ""
    );

    setPrecoUnitario(
      ""
    );

    setDescricaoValorZero(
      ""
    );
  }


  useEffect(() => {
    if (!estaAberto) {
      return;
    }


    function fecharComEscape(
      event
    ) {
      if (
        event.key ===
        "Escape"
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
    onFechar,
  ]);


  const servicosUtilizados =
    useMemo(() => {
      return new Set(
        itensAtuais
          .map(
            (itemAtual) =>
              String(
                itemAtual?.servico ||
                ""
              )
          )
          .filter(Boolean)
      );
    }, [
      itensAtuais,
    ]);


  const servicosFixosDisponiveis =
    useMemo(() => {
      return servicos.filter(
        (servico) =>
          servico?.ativo &&
          servico?.tipo_preco ===
            TIPO_PRECO_SERVICO.FIXO &&
          !servicosUtilizados.has(
            String(
              servico.id
            )
          )
      );
    }, [
      servicos,
      servicosUtilizados,
    ]);


  const opcoesServicos =
    useMemo(() => {
      return (
        servicosFixosDisponiveis
          .map(
            (servico) => ({
              value:
                String(
                  servico.id
                ),

              label:
                servico.nome,
            })
          )
      );
    }, [
      servicosFixosDisponiveis,
    ]);


  const opcaoServicoSelecionada =
    useMemo(() => {
      return (
        opcoesServicos.find(
          (opcao) =>
            opcao.value ===
            String(
              servicoSelecionadoId
            )
        ) ||
        null
      );
    }, [
      opcoesServicos,
      servicoSelecionadoId,
    ]);


  const servicoSelecionado =
    useMemo(() => {
      if (!novoFixo) {
        return item;
      }


      return (
        servicosFixosDisponiveis
          .find(
            (servico) =>
              String(
                servico.id
              ) ===
              String(
                servicoSelecionadoId
              )
          ) ||
        null
      );
    }, [
      novoFixo,
      item,
      servicosFixosDisponiveis,
      servicoSelecionadoId,
    ]);


  const unidadeFixo =
    itemFixo
      ? item?.unidade_medida
      : servicoSelecionado
          ?.unidade_medida;


  const precoFixo =
    itemFixo
      ? obterPrecoFixo(
          item
        )
      : servicoSelecionado
          ?.preco;


  const subtotal =
    useMemo(() => {
      const quantidadeNumerica =
        Number(
          quantidade
        );


      const precoNumerico =
        Number(
          itemAvaliacao
            ? precoUnitario
            : precoFixo
        );


      if (
        quantidade === "" ||
        Number.isNaN(
          quantidadeNumerica
        ) ||
        quantidadeNumerica <= 0 ||
        Number.isNaN(
          precoNumerico
        ) ||
        precoNumerico < 0
      ) {
        return null;
      }


      return (
        quantidadeNumerica *
        precoNumerico
      );
    }, [
      quantidade,
      itemAvaliacao,
      precoUnitario,
      precoFixo,
    ]);


  /*
   * Ao abrir, a lista do select de serviços é medida contra a caixa do
   * modal: abre embaixo quando cabe ou quando há mais espaço embaixo que em
   * cima; senão, em cima. A altura máxima é o espaço até a borda da caixa,
   * com rolagem própria, para a lista não passar da borda nem fazer o
   * modal crescer ou rolar.
   */
  function posicionarListaServicos() {
    const caixa =
      caixaModalRef.current;

    const seletor =
      seletorServicoRef.current;

    if (!caixa || !seletor) {
      return;
    }


    const limites =
      caixa.getBoundingClientRect();

    const controle =
      seletor.getBoundingClientRect();

    const espacoAbaixo =
      limites.bottom -
      controle.bottom -
      FOLGA_LISTA_SERVICOS;

    const espacoAcima =
      controle.top -
      limites.top -
      FOLGA_LISTA_SERVICOS;

    const abrirAbaixo =
      espacoAbaixo >=
        ALTURA_MINIMA_LISTA_ABAIXO ||
      espacoAbaixo >= espacoAcima;


    setPosicaoListaServicos({
      placement:
        abrirAbaixo
          ? "bottom"
          : "top",

      maxHeight:
        Math.max(
          0,
          Math.min(
            ALTURA_MAXIMA_LISTA_SERVICOS,
            abrirAbaixo
              ? espacoAbaixo
              : espacoAcima
          )
        ),
    });
  }


  function selecionarServico(
    opcao
  ) {
    const novoId =
      opcao?.value ||
      "";


    setServicoSelecionadoId(
      novoId
    );

    setQuantidade(
      ""
    );

    setErro(
      null
    );
  }


  function alterarUnidadeMedida(
    event
  ) {
    const novaUnidade =
      event.target.value;


    setUnidadeMedida(
      novaUnidade
    );


    if (
      novaUnidade ===
      "SERVICO_COMPLETO"
    ) {
      setQuantidade(
        "1"
      );
    }


    setErro(
      null
    );
  }


  function alterarPrecoUnitario(
    event
  ) {
    const novoPreco =
      event.target.value;


    setPrecoUnitario(
      novoPreco
    );


    if (
      novoPreco !== "" &&
      Number(
        novoPreco
      ) > 0
    ) {
      setDescricaoValorZero(
        ""
      );
    }


    setErro(
      null
    );
  }


  function confirmar() {
    setErro(
      null
    );


    if (itemAvaliacao) {
      const descricaoNormalizada =
        descricaoComercial.trim();


      if (!descricaoNormalizada) {
        setErro(
          "Informe a descrição comercial."
        );

        return;
      }


      if (!unidadeMedida) {
        setErro(
          "Informe a unidade de medida."
        );

        return;
      }


      const erroQuantidade =
        validarQuantidade(
          quantidade,
          unidadeMedida
        );


      if (erroQuantidade) {
        setErro(
          erroQuantidade
        );

        return;
      }


      if (
        precoUnitario === "" ||
        precoUnitario === null ||
        precoUnitario === undefined
      ) {
        setErro(
          "Informe o preço unitário."
        );

        return;
      }


      const precoNumerico =
        Number(
          precoUnitario
        );


      if (
        Number.isNaN(
          precoNumerico
        ) ||
        precoNumerico < 0
      ) {
        setErro(
          "O preço unitário deve ser maior ou igual a zero."
        );

        return;
      }


      const descricaoZeroNormalizada =
        descricaoValorZero.trim();


      if (
        precoNumerico === 0 &&
        !descricaoZeroNormalizada
      ) {
        setErro(
          "Informe o motivo para o item possuir preço unitário igual a zero."
        );

        return;
      }


      onConfirmar({
        ...item,

        descricao_comercial:
          descricaoNormalizada,

        unidade_medida:
          unidadeMedida,

        quantidade:
          quantidade,

        preco_unitario:
          precoUnitario,

        descricao_valor_zero:
          precoNumerico === 0
            ? descricaoZeroNormalizada
            : "",
      });


      return;
    }


    if (
      novoFixo &&
      !servicoSelecionado
    ) {
      setErro(
        "Selecione um serviço."
      );

      return;
    }


    const erroQuantidade =
      validarQuantidade(
        quantidade,
        unidadeFixo
      );


    if (erroQuantidade) {
      setErro(
        erroQuantidade
      );

      return;
    }


    if (itemFixo) {
      onConfirmar({
        ...item,

        quantidade:
          quantidade,
      });

      return;
    }


    onConfirmar({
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
        servicoSelecionado
          .unidade_medida,

      quantidade:
        quantidade,

      preco_unitario:
        servicoSelecionado
          .preco,

      parecer_tecnico:
        "",

      descricao_valor_zero:
        "",
    });
  }


  if (!estaAberto) {
    return null;
  }


  const titulo =
    itemAvaliacao
      ? "Precificar item por avaliação"
      : itemFixo
        ? "Alterar item de preço fixo"
        : "Adicionar item de preço fixo";


  const textoConfirmar =
    itemAvaliacao
      ? "Precificar"
      : itemFixo
        ? "Salvar alteração"
        : "Adicionar";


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
      <div
        ref={caixaModalRef}
        className="w-full max-w-3xl max-h-[90vh] md:ml-64 bg-white rounded-lg shadow-xl overflow-y-auto"
      >
        <div className="p-5">
          {/* Cabeçalho */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">
              {titulo}
            </h2>

            <button
              type="button"
              onClick={
                onFechar
              }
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


          <div className="space-y-4 border border-gray-300 rounded-lg p-4 shadow-sm bg-gray-50">
            <div className="grid grid-cols-1 md:grid-cols-2 items-end gap-4">
              {/* Serviço */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  {novoFixo && (
                    <span className="text-red-500">
                      *{" "}
                    </span>
                  )}

                  Serviço
                </label>

                {novoFixo ? (
                  <div ref={seletorServicoRef}>
                    <SelectPesquisa
                      options={
                        opcoesServicos
                      }
                      value={
                        opcaoServicoSelecionada
                      }
                      onChange={
                        selecionarServico
                      }
                      placeholder="Selecione um serviço fixo..."
                      onMenuOpen={
                        posicionarListaServicos
                      }
                      menuPlacement={
                        posicaoListaServicos.placement
                      }
                      maxMenuHeight={
                        posicaoListaServicos.maxHeight
                      }
                      minMenuHeight={
                        posicaoListaServicos.maxHeight
                      }
                      menuShouldScrollIntoView={false}
                    />
                  </div>
                ) : (
                  <input
                    type="text"
                    readOnly
                    value={
                      obterNomeServico(
                        item
                      )
                    }
                    className="w-full border border-gray-200 bg-gray-100 text-gray-600 shadow-sm rounded px-3 py-2 text-sm outline-none cursor-not-allowed"
                  />
                )}
              </div>


              {/* Tipo */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  Tipo de preço
                </label>

                <input
                  type="text"
                  readOnly
                  value={
                    novoFixo
                      ? (
                          servicoSelecionado
                            ? formatarTipoPreco(
                                servicoSelecionado
                                  .tipo_preco
                              )
                            : ""
                        )
                      : formatarTipoPreco(
                          item
                            ?.tipo_preco
                        )
                  }
                  className="w-full border border-gray-200 bg-gray-100 text-gray-600 shadow-sm rounded px-3 py-2 text-sm outline-none cursor-not-allowed"
                />
              </div>


              {/* Descrição do catálogo/snapshot */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">
                  Descrição do serviço
                </label>

                <div className={CLASSE_TEXTO_LEITURA}>
                  {obterDescricaoServico(
                    servicoSelecionado
                  ) || (
                    <span className="text-gray-400">
                      Sem descrição cadastrada.
                    </span>
                  )}
                </div>
              </div>


              {/* Parecer da avaliação */}
              {itemAvaliacao && (
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-1">
                    Parecer técnico
                  </label>

                  <div className={CLASSE_TEXTO_LEITURA}>
                    {item
                      ?.parecer_tecnico ||
                      ""}
                  </div>
                </div>
              )}


              {/* Descrição comercial */}
              {itemAvaliacao && (
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-1">
                    <span className="text-red-500">
                      *{" "}
                    </span>

                    Descrição comercial
                  </label>

                  <textarea
                    value={
                      descricaoComercial
                    }
                    onChange={(event) => {
                      setDescricaoComercial(
                        event.target.value
                      );

                      setErro(
                        null
                      );
                    }}
                    maxLength={500}
                    rows={4}
                    placeholder="Descreva comercialmente o serviço que será apresentado ao cliente."
                    className="w-full border border-gray-300 bg-white shadow-sm rounded px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-400 resize-y"
                  />

                  <div className="flex justify-end mt-1">
                    <span className="text-xs text-gray-500">
                      {
                        descricaoComercial.length
                      }
                      /500
                    </span>
                  </div>
                </div>
              )}
            </div>


            {/* Dados de preço */}
            {(itemAvaliacao ||
              itemFixo ||
              servicoSelecionado) && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 items-end gap-3 border-t border-gray-300 pt-4">
                {/* Unidade */}
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {itemAvaliacao && (
                      <span className="text-red-500">
                        *{" "}
                      </span>
                    )}

                    Contabilizado por
                  </label>

                  {itemAvaliacao ? (
                    <select
                      value={
                        unidadeMedida
                      }
                      onChange={
                        alterarUnidadeMedida
                      }
                      className="w-full border border-gray-300 bg-white shadow-sm rounded px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-400"
                    >
                      <option value="">
                        Selecione
                      </option>

                      {UNIDADES_AVALIACAO.map(
                        (unidade) => (
                          <option
                            key={
                              unidade
                            }
                            value={
                              unidade
                            }
                          >
                            {
                              formatarUnidadeMedida(
                                unidade
                              )
                            }
                          </option>
                        )
                      )}
                    </select>
                  ) : (
                    <input
                      type="text"
                      readOnly
                      value={
                        formatarUnidadeMedida(
                          unidadeFixo
                        )
                      }
                      className="w-full border border-gray-200 bg-gray-100 text-gray-600 shadow-sm rounded px-3 py-2 text-sm outline-none cursor-not-allowed"
                    />
                  )}
                </div>


                {/* Preço */}
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {itemAvaliacao && (
                      <span className="text-red-500">
                        *{" "}
                      </span>
                    )}

                    Preço unitário (R$)
                  </label>

                  {itemAvaliacao ? (
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={
                        precoUnitario
                      }
                      onChange={
                        alterarPrecoUnitario
                      }
                      className="w-full border border-gray-300 bg-white shadow-sm rounded px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-400"
                    />
                  ) : (
                    <input
                      type="text"
                      readOnly
                      value={
                        formatarValor(
                          precoFixo
                        )
                      }
                      className="w-full border border-gray-200 bg-gray-100 text-gray-600 shadow-sm rounded px-3 py-2 text-sm outline-none cursor-not-allowed"
                    />
                  )}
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
                    min="0.01"
                    step="0.01"
                    value={
                      quantidade
                    }
                    readOnly={
                      itemAvaliacao &&
                      unidadeMedida ===
                        "SERVICO_COMPLETO"
                    }
                    onChange={(event) => {
                      setQuantidade(
                        event.target.value
                      );

                      setErro(
                        null
                      );
                    }}
                    className={`w-full border shadow-sm rounded px-3 py-2 text-sm outline-none ${
                      itemAvaliacao &&
                      unidadeMedida ===
                        "SERVICO_COMPLETO"
                        ? "border-gray-200 bg-gray-100 text-gray-600 cursor-not-allowed"
                        : "border-gray-300 bg-white focus:ring-1 focus:ring-gray-400"
                    }`}
                  />
                </div>


                {/* Subtotal */}
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Total do item (R$)
                  </label>

                  <input
                    type="text"
                    readOnly
                    value={
                      subtotal !== null
                        ? formatarValor(
                            subtotal
                          )
                        : ""
                    }
                    className="w-full border border-gray-200 bg-gray-100 text-gray-600 shadow-sm rounded px-3 py-2 text-sm outline-none cursor-not-allowed"
                  />
                </div>
              </div>
            )}


            {/* Preço zero */}
            {itemAvaliacao &&
              precoUnitario !== "" &&
              Number(
                precoUnitario
              ) === 0 && (
              <div>
                <label className="block text-sm font-medium mb-1">
                  <span className="text-red-500">
                    *{" "}
                  </span>

                  Justificativa do valor zero
                </label>

                <textarea
                  value={
                    descricaoValorZero
                  }
                  onChange={(event) => {
                    setDescricaoValorZero(
                      event.target.value
                    );

                    setErro(
                      null
                    );
                  }}
                  maxLength={500}
                  rows={3}
                  placeholder="Informe por que este item possui preço unitário igual a zero."
                  className="w-full border border-gray-300 bg-white shadow-sm rounded px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-400 resize-y"
                />

                <div className="flex justify-end mt-1">
                  <span className="text-xs text-gray-500">
                    {
                      descricaoValorZero.length
                    }
                    /500
                  </span>
                </div>
              </div>
            )}
          </div>


          {erro && (
            <div className="mt-3 bg-red-50 border-l-4 border-red-500 p-3 rounded">
              <p className="text-sm text-red-700 font-medium">
                {erro}
              </p>
            </div>
          )}


          <div className="flex justify-end gap-2 mt-4">
            <button
              type="button"
              onClick={
                onFechar
              }
              className="px-4 py-2 border border-gray-300 bg-gray-200 text-gray-600 rounded hover:bg-gray-300 transition-colors text-sm font-medium outline-none focus:bg-gray-300 focus:ring-2 focus:ring-gray-200"
            >
              Cancelar
            </button>

            <button
              type="button"
              onClick={
                confirmar
              }
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm font-medium outline-none focus:bg-blue-700 focus:ring-2 focus:ring-blue-500"
            >
              {textoConfirmar}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}