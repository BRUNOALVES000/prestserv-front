import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import ModalPrecificacao
  from "./ModalPrecificacao";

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


const mapaCampos = {
  detail:
    "Mensagem do Sistema",

  non_field_errors:
    "Atenção",

  cliente:
    "Cliente",

  observacoes: "Observações da proposta",

  itens_avaliacao:
    "Itens por avaliação",

  itens_fixos:
    "Itens de preço fixo",

  id:
    "Item",

  servico:
    "Serviço",

  descricao_comercial:
    "Descrição comercial",

  unidade_medida:
    "Unidade de medida",

  quantidade:
    "Quantidade",

  preco_unitario:
    "Preço unitário",

  descricao_valor_zero:
    "Justificativa do valor zero",
};


function extrairErros(
  erro
) {
  if (!erro) {
    return [];
  }


  if (
    typeof erro ===
    "string"
  ) {
    return [
      {
        titulo:
          "Erro",

        msg:
          erro,
      },
    ];
  }


  const listaErros = [];


  function processarObjeto(
    obj,
    prefixo = ""
  ) {
    Object.entries(
      obj
    ).forEach(
      ([
        campo,
        valor,
      ]) => {
        const titulo =
          mapaCampos[campo] ||
          campo;


        const tituloFinal =
          prefixo
            ? `${prefixo} - ${titulo}`
            : titulo;


        if (
          Array.isArray(
            valor
          )
        ) {
          valor.forEach(
            (
              item,
              index
            ) => {
              if (
                typeof item ===
                  "object" &&
                item !== null
              ) {
                processarObjeto(
                  item,
                  `${tituloFinal} ${index + 1}`
                );
              } else {
                listaErros.push({
                  titulo:
                    tituloFinal,

                  msg:
                    String(
                      item
                    ),
                });
              }
            }
          );

          return;
        }


        if (
          typeof valor ===
            "object" &&
          valor !== null
        ) {
          processarObjeto(
            valor,
            tituloFinal
          );

          return;
        }


        listaErros.push({
          titulo:
            tituloFinal,

          msg:
            String(
              valor
            ),
        });
      }
    );
  }


  if (
    typeof erro ===
    "object"
  ) {
    processarObjeto(
      erro
    );


    return (
      listaErros.length >
        0
        ? listaErros
        : [
            {
              titulo:
                "Erro",

              msg:
                "Erro desconhecido.",
            },
          ]
    );
  }


  return [
    {
      titulo:
        "Erro",

      msg:
        "Ocorreu um erro inesperado.",
    },
  ];
}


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


function formatarQuantidade(
  valor
) {
  if (
    valor === null ||
    valor === undefined ||
    valor === ""
  ) {
    return "-";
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
    return valor;
  }


  return numero.toLocaleString(
    "pt-BR",
    {
      maximumFractionDigits: 2,
    }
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
    return "-";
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
    return "-";
  }


  return numero.toLocaleString(
    "pt-BR",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  );
}


function formatarEnderecoExecucao(
  orcamento
) {
  if (!orcamento) {
    return "-";
  }


  return [
    orcamento
      .logradouro_execucao,

    orcamento
      .numero_execucao
      ? `Nº ${orcamento.numero_execucao}`
      : "",

    orcamento
      .complemento_execucao,

    orcamento
      .bairro_execucao
      ? `Bairro: ${orcamento.bairro_execucao}`
      : "",

    orcamento
      .cidade_execucao &&
    orcamento
      .estado_execucao
      ? `${orcamento.cidade_execucao}/${orcamento.estado_execucao}`
      : (
          orcamento
            .cidade_execucao ||
          orcamento
            .estado_execucao ||
          ""
        ),

    orcamento
      .cep_execucao
      ? `CEP: ${orcamento.cep_execucao}`
      : "",
  ]
    .filter(Boolean)
    .join(", ") ||
    "-";
}


function itemAvaliacaoEstaPrecificado(
  item
) {
  const descricao =
    item
      ?.descricao_comercial
      ?.trim();

  const unidade =
    item
      ?.unidade_medida;

  const quantidade =
    Number(
      item?.quantidade
    );

  const preco =
    Number(
      item?.preco_unitario
    );


  if (
    !descricao ||
    !unidade ||
    item?.quantidade === "" ||
    item?.quantidade === null ||
    item?.quantidade === undefined ||
    Number.isNaN(
      quantidade
    ) ||
    quantidade <= 0 ||
    item?.preco_unitario === "" ||
    item?.preco_unitario === null ||
    item?.preco_unitario === undefined ||
    Number.isNaN(
      preco
    ) ||
    preco < 0
  ) {
    return false;
  }


  if (
    unidade ===
      "UNIDADE" &&
    !Number.isInteger(
      quantidade
    )
  ) {
    return false;
  }


  if (
    unidade ===
      "SERVICO_COMPLETO" &&
    quantidade !== 1
  ) {
    return false;
  }


  if (
    preco === 0 &&
    !item
      ?.descricao_valor_zero
      ?.trim()
  ) {
    return false;
  }


  if (
    preco > 0 &&
    item
      ?.descricao_valor_zero
      ?.trim()
  ) {
    return false;
  }


  return true;
}


function itemFixoEstaValido(
  item
) {
  const quantidade =
    Number(
      item?.quantidade
    );


  if (
    item?.quantidade === "" ||
    item?.quantidade === null ||
    item?.quantidade === undefined ||
    Number.isNaN(
      quantidade
    ) ||
    quantidade <= 0
  ) {
    return false;
  }


  if (
    item?.unidade_medida ===
      "UNIDADE" &&
    !Number.isInteger(
      quantidade
    )
  ) {
    return false;
  }


  return true;
}


function calcularSubtotal(
  item
) {
  const quantidade =
    Number(
      item?.quantidade
    );

  const preco =
    Number(
      item?.preco_unitario
    );


  if (
    Number.isNaN(
      quantidade
    ) ||
    quantidade <= 0 ||
    Number.isNaN(
      preco
    ) ||
    preco < 0
  ) {
    return null;
  }


  return (
    quantidade *
    preco
  );
}


function chaveItem(
  item
) {
  return (
    item?.id ??
    item?._chave_local
  );
}


export default function PrecificacaoForm({
  onSubmit,
  defaultValues,
  servicos = [],
  voltarPara = "/orcamentos",
}) {
  const navigate =
    useNavigate();


  const contadorLocal =
    useRef(0);


  const [
    itensAvaliacao,
    setItensAvaliacao,
  ] = useState([]);

  const [
    itensFixos,
    setItensFixos,
  ] = useState([]);

  const [
    modalAberto,
    setModalAberto,
  ] = useState(false);

  const [
    itemSelecionado,
    setItemSelecionado,
  ] = useState(null);

  const [
    erroServidor,
    setErroServidor,
  ] = useState(null);

  const [
    submetendo,
    setSubmetendo,
  ] = useState(false);

  const [observacoes, setObservacoes] = useState(
    defaultValues?.observacoes || "",
  );


  useEffect(() => {
    const itens =
      Array.isArray(
        defaultValues?.itens
      )
        ? defaultValues.itens
        : [];


    setItensAvaliacao(
      itens
        .filter(
          (item) =>
            item.tipo_preco ===
            TIPO_PRECO_SERVICO.AVALIACAO
        )
        .map(
          (item) => ({
            ...item,

            /*
             * Nunca usamos descricao_servico
             * como valor inicial da
             * descricao_comercial.
             */
            descricao_comercial:
              item
                .descricao_comercial ||
              "",
          })
        )
    );


    setItensFixos(
      itens
        .filter(
          (item) =>
            item.tipo_preco ===
            TIPO_PRECO_SERVICO.FIXO
        )
        .map(
          (item) => ({
            ...item,
          })
        )
    );
  }, [
    defaultValues,
  ]);


  const itensAtuais =
    useMemo(
      () => [
        ...itensAvaliacao,
        ...itensFixos,
      ],
      [
        itensAvaliacao,
        itensFixos,
      ]
    );


  const servicosUtilizados =
    useMemo(() => {
      return new Set(
        itensAtuais
          .map(
            (item) =>
              String(
                item?.servico ||
                ""
              )
          )
          .filter(Boolean)
      );
    }, [
      itensAtuais,
    ]);


  const existeFixoDisponivel =
    useMemo(() => {
      return servicos.some(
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


  const avaliacoesConcluidas =
    useMemo(() => {
      return itensAvaliacao.every(
        itemAvaliacaoEstaPrecificado
      );
    }, [
      itensAvaliacao,
    ]);


  const fixosValidos =
    useMemo(() => {
      return itensFixos.every(
        itemFixoEstaValido
      );
    }, [
      itensFixos,
    ]);


  const valorTotalLocal =
    useMemo(() => {
      if (
        !avaliacoesConcluidas ||
        !fixosValidos
      ) {
        return null;
      }


      return itensAtuais.reduce(
        (
          total,
          item
        ) => {
          const subtotal =
            calcularSubtotal(
              item
            );


          return (
            total +
            (
              subtotal ??
              0
            )
          );
        },
        0
      );
    }, [
      itensAtuais,
      avaliacoesConcluidas,
      fixosValidos,
    ]);


  const mensagensErro =
    extrairErros(
      erroServidor
    );

  const erroObservacoes = Array.isArray(erroServidor?.observacoes)
    ? erroServidor.observacoes.join(" ")
    : null;


  function abrirNovoFixo() {
    setItemSelecionado(
      null
    );

    setModalAberto(
      true
    );
  }


  function abrirEdicaoItem(
    item
  ) {
    setItemSelecionado(
      item
    );

    setModalAberto(
      true
    );
  }


  function fecharModal() {
    setModalAberto(
      false
    );

    setItemSelecionado(
      null
    );
  }


  function confirmarItem(
    itemAtualizado
  ) {
    if (
      itemAtualizado
        .tipo_preco ===
      TIPO_PRECO_SERVICO.AVALIACAO
    ) {
      setItensAvaliacao(
        (
          itensAnteriores
        ) =>
          itensAnteriores.map(
            (item) =>
              item.id ===
              itemAtualizado.id
                ? itemAtualizado
                : item
          )
      );


      setErroServidor(
        null
      );

      fecharModal();

      return;
    }


    if (
      itemAtualizado.id
    ) {
      setItensFixos(
        (
          itensAnteriores
        ) =>
          itensAnteriores.map(
            (item) =>
              item.id ===
              itemAtualizado.id
                ? itemAtualizado
                : item
          )
      );


      setErroServidor(
        null
      );

      fecharModal();

      return;
    }


    if (
      itemAtualizado
        ._chave_local
    ) {
      setItensFixos(
        (
          itensAnteriores
        ) =>
          itensAnteriores.map(
            (item) =>
              item._chave_local ===
              itemAtualizado
                ._chave_local
                ? itemAtualizado
                : item
          )
      );


      setErroServidor(
        null
      );

      fecharModal();

      return;
    }


    contadorLocal.current +=
      1;


    setItensFixos(
      (
        itensAnteriores
      ) => [
        ...itensAnteriores,

        {
          ...itemAtualizado,

          _chave_local:
            `novo-fixo-${contadorLocal.current}`,
        },
      ]
    );


    setErroServidor(
      null
    );

    fecharModal();
  }


  function removerItemFixo(
    item
  ) {
    const nome =
      item.nome_servico ||
      "este serviço";


    const confirmou =
      window.confirm(
        `Deseja realmente remover ${nome} do orçamento?`
      );


    if (!confirmou) {
      return;
    }


    const chave =
      chaveItem(
        item
      );


    setItensFixos(
      (
        itensAnteriores
      ) =>
        itensAnteriores.filter(
          (itemAtual) =>
            chaveItem(
              itemAtual
            ) !==
            chave
        )
    );


    setErroServidor(
      null
    );
  }


  function montarPayload() {
    return {
      itens_avaliacao:
        itensAvaliacao.map(
          (item) => ({
            id:
              item.id,

            descricao_comercial:
              item
                .descricao_comercial
                .trim(),

            unidade_medida:
              item
                .unidade_medida,

            quantidade:
              item
                .quantidade,

            preco_unitario:
              item
                .preco_unitario,

            descricao_valor_zero:
              item
                .descricao_valor_zero
                ?.trim() ||
              "",
          })
        ),


      itens_fixos:
        itensFixos.map(
          (item) => {
            if (
              item.id
            ) {
              return {
                id:
                  item.id,

                quantidade:
                  item.quantidade,
              };
            }


            return {
              servico:
                item.servico,

              quantidade:
                item.quantidade,
            };
          }
        ),

      observacoes: observacoes.trim(),
    };
  }


  async function handleSubmit(
    event
  ) {
    event.preventDefault();


    setErroServidor(
      null
    );


    const pendentes =
      itensAvaliacao.filter(
        (item) =>
          !itemAvaliacaoEstaPrecificado(
            item
          )
      );


    if (
      pendentes.length >
      0
    ) {
      setErroServidor({
        itens_avaliacao:
          "Todos os itens sob avaliação devem possuir dados comerciais e de precificação válidos antes da conclusão.",
      });

      return;
    }


    if (!fixosValidos) {
      setErroServidor({
        itens_fixos:
          "Existem itens de preço fixo com quantidade inválida.",
      });

      return;
    }


    const payload =
      montarPayload();


    try {
      setSubmetendo(
        true
      );


      const resultado =
        await onSubmit(
          payload
        );


      const idDestino =
        resultado?.id ??
        defaultValues?.id;


      if (!idDestino) {
        throw new Error(
          "Servidor não retornou id do orçamento."
        );
      }


      navigate(
        `/orcamentos/${idDestino}`
      );
    } catch (error) {
      console.error(
        "Erro ao concluir precificação:",
        error
      );


      if (
        error?.response?.data
      ) {
        setErroServidor(
          error.response.data
        );
      } else if (
        error?.message
      ) {
        setErroServidor(
          error.message
        );
      } else {
        setErroServidor(
          "Erro inesperado ao concluir a precificação."
        );
      }
    } finally {
      setSubmetendo(
        false
      );
    }
  }


  return (
    <>
      <ModalPrecificacao
        estaAberto={
          modalAberto
        }
        onFechar={
          fecharModal
        }
        onConfirmar={
          confirmarItem
        }
        item={
          itemSelecionado
        }
        servicos={
          servicos
        }
        itensAtuais={
          itensAtuais
        }
      />


      <form
        onSubmit={
          handleSubmit
        }
        className="space-y-6"
      >
        {/* Cabeçalho */}
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Precificação
            {defaultValues?.id
              ? ` — Orçamento Nº ${defaultValues.id}`
              : ""}
          </h1>
        </div>


        {/* Erros */}
        {mensagensErro.length >
          0 && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md shadow-sm">
            <h3 className="text-sm font-bold text-red-800">
              Não foi possível concluir a precificação
            </h3>

            <ul className="mt-2 text-sm text-red-700 list-disc list-inside space-y-1">
              {mensagensErro.map(
                (
                  item,
                  index
                ) => (
                  <li
                    key={
                      index
                    }
                  >
                    <strong>
                      {
                        item.titulo
                      }
                      :
                    </strong>{" "}
                    {
                      item.msg
                    }
                  </li>
                )
              )}
            </ul>
          </div>
        )}


        {/* Dados do orçamento */}
        <section>
          <h2 className="text-lg font-semibold mb-3 text-gray-700">
            Dados do orçamento
          </h2>


          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Cliente
              </label>

              <input
                type="text"
                readOnly
                value={
                  defaultValues
                    ?.cliente_nome ||
                  ""
                }
                className="w-full border border-gray-200 bg-gray-50 text-gray-600 shadow-sm rounded px-3 py-2 text-sm outline-none cursor-not-allowed"
              />
            </div>


            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">
                Local de execução
              </label>

              <input
                type="text"
                readOnly
                value={
                  formatarEnderecoExecucao(
                    defaultValues
                  )
                }
                title={
                  formatarEnderecoExecucao(
                    defaultValues
                  )
                }
                className="w-full border border-gray-200 bg-gray-50 text-gray-600 shadow-sm rounded px-3 py-2 text-sm outline-none cursor-not-allowed"
              />
            </div>


            <div className="md:col-span-2">
              <label
                htmlFor="observacoes"
                className="block text-sm font-medium mb-1"
              >
                Observações da proposta
              </label>

              <textarea
                id="observacoes"
                value={observacoes}
                onChange={(event) => setObservacoes(event.target.value)}
                rows={4}
                maxLength={1000}
                placeholder="Escreva observações gerais que serão apresentadas ao cliente."
                disabled={submetendo}
                className="w-full border border-gray-300 bg-white shadow-sm rounded px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-400 resize-y disabled:bg-gray-100 disabled:cursor-not-allowed"
              />

              <div className="flex justify-between gap-4 mt-1">
                <div>
                  {erroObservacoes && (
                    <p className="text-red-500 text-xs">{erroObservacoes}</p>
                  )}
                </div>

                <p className="text-xs text-gray-500">
                  {observacoes.length}/1000
                </p>
              </div>
            </div>
          </div>
        </section>


        {/* Itens */}
        <section className="border-t border-gray-400 pt-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-gray-700">
              Itens do orçamento
            </h2>

            <button
              type="button"
              onClick={
                abrirNovoFixo
              }
              disabled={
                submetendo ||
                !existeFixoDisponivel
              }
              title={
                existeFixoDisponivel
                  ? "Adicionar serviço de preço fixo"
                  : "Não há serviços fixos disponíveis para adicionar"
              }
              className="px-3 py-1.5 text-sm border border-blue-600 text-blue-600 bg-blue-50 rounded hover:bg-blue-100 transition-colors focus:ring-1 focus:ring-blue-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Adicionar item fixo
            </button>
          </div>


          {!itensAtuais.length ? (
            <p className="text-sm text-gray-500 mt-4">
              Nenhum item encontrado.
            </p>
          ) : (
            <div className="overflow-x-auto w-full border border-gray-300 bg-white rounded-lg shadow-sm mt-4">
              <table className="w-full text-sm text-left border-collapse table-fixed min-w-[850px]">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 font-semibold">
                      Serviço
                    </th>

                    <th className="px-4 py-3 font-semibold w-28">
                      Tipo
                    </th>

                    <th className="px-4 py-3 font-semibold w-36">
                      Unidade
                    </th>

                    <th className="px-4 py-3 font-semibold text-center w-28">
                      Preço (R$)
                    </th>

                    <th className="px-4 py-3 font-semibold text-center w-24">
                      Qtd.
                    </th>

                    <th className="px-4 py-3 font-semibold text-center w-28">
                      Total (R$)
                    </th>

                    <th className="px-4 py-3 font-semibold text-center w-28">
                      Situação
                    </th>

                    <th className="px-4 py-3 font-semibold text-center w-24">
                      Ações
                    </th>
                  </tr>
                </thead>


                <tbody>
                  {itensAtuais.map(
                    (item) => {
                      const avaliacao =
                        item.tipo_preco ===
                        TIPO_PRECO_SERVICO.AVALIACAO;

                      const precificado =
                        avaliacao
                          ? itemAvaliacaoEstaPrecificado(
                              item
                            )
                          : true;

                      const subtotal =
                        calcularSubtotal(
                          item
                        );


                      return (
                        <tr
                          key={
                            chaveItem(
                              item
                            )
                          }
                          className="border-b border-gray-300 last:border-b-0 hover:bg-gray-50 transition-colors"
                        >
                          <td
                            className="px-4 py-3 truncate max-w-0"
                            title={
                              item.nome_servico ||
                              ""
                            }
                          >
                            {
                              item.nome_servico ||
                              "-"
                            }
                          </td>


                          <td className="px-4 py-3">
                            {formatarTipoPreco(
                              item.tipo_preco
                            )}
                          </td>


                          <td className="px-4 py-3">
                            {formatarUnidadeMedida(
                              item.unidade_medida
                            )}
                          </td>


                          <td className="px-4 py-3 text-center">
                            {formatarValor(
                              item.preco_unitario
                            )}
                          </td>


                          <td className="px-4 py-3 text-center">
                            {formatarQuantidade(
                              item.quantidade
                            )}
                          </td>


                          <td className="px-4 py-3 text-center">
                            {formatarValor(
                              subtotal
                            )}
                          </td>


                          <td className="px-4 py-3 text-center">
                            {avaliacao ? (
                              <span
                                className={`inline-flex px-2 py-1 text-xs font-semibold rounded-lg border ${
                                  precificado
                                    ? "bg-green-100 text-green-700 border-green-200"
                                    : "bg-yellow-100 text-yellow-700 border-yellow-200"
                                }`}
                              >
                                {precificado
                                  ? "Precificado"
                                  : "Pendente"}
                              </span>
                            ) : (
                              <span className="text-gray-500 text-xs font-medium">
                                Fixo
                              </span>
                            )}
                          </td>


                          <td className="px-4 py-3">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  abrirEdicaoItem(
                                    item
                                  )
                                }
                                disabled={
                                  submetendo
                                }
                                title={
                                  avaliacao
                                    ? "Precificar item"
                                    : "Alterar quantidade"
                                }
                                className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-full transition-colors focus:bg-blue-100 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  strokeWidth={1.5}
                                  stroke="currentColor"
                                  className="size-5"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Z"
                                  />
                                </svg>
                              </button>


                              {!avaliacao && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    removerItemFixo(
                                      item
                                    )
                                  }
                                  disabled={
                                    submetendo
                                  }
                                  title="Remover item"
                                  className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-100 rounded-full transition-colors focus:bg-red-100 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth={1.5}
                                    stroke="currentColor"
                                    className="size-5"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
                                    />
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
        </section>


        {/* Total */}
        <section className="border-t border-gray-400 pt-4">
          <h2 className="text-lg font-semibold mb-3 text-gray-700">
            Valor do orçamento
          </h2>

          <div className="max-w-sm">
            <label className="block text-sm font-medium mb-1">
              Valor total previsto (R$)
            </label>

            <input
              type="text"
              readOnly
              value={
                valorTotalLocal !==
                null
                  ? formatarValor(
                      valorTotalLocal
                    )
                  : ""
              }
              placeholder={
                valorTotalLocal ===
                null
                  ? "Preencha todos os itens de avaliação"
                  : ""
              }
              className="w-full border border-gray-200 bg-gray-50 text-gray-600 shadow-sm rounded px-3 py-2 text-sm outline-none cursor-not-allowed"
            />
          </div>
        </section>


        {/* Botões */}
        <div className="flex justify-end gap-2 border-t border-gray-300 pt-4">
          <Link
            to={
              voltarPara
            }
            className="px-4 py-2 border border-gray-300 bg-gray-200 text-gray-600 rounded hover:bg-gray-300 transition-colors text-sm font-medium outline-none focus:bg-gray-300 focus:ring-2 focus:ring-gray-200"
          >
            Voltar
          </Link>

          <button
            type="submit"
            disabled={
              submetendo
            }
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium outline-none focus:bg-green-600 focus:ring-2 focus:ring-green-500"
          >
            {submetendo
              ? "Concluindo..."
              : "Concluir precificação"}
          </button>
        </div>
      </form>
    </>
  );
}