import React, {
  useMemo,
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import ModalAvaliacaoTecnica
  from "./ModalAvaliacaoTecnica";

import { useAuth } from "../../contexts/AuthContext";
import { PERMISSAO } from "../../constants/permissoes";
import { temPermissao } from "../../utils/permissoes";
import { ehNaoEncontrado } from "../../utils/mensagensErro";
import { MENSAGEM_ORCAMENTO_FORA_DO_ACESSO } from "../../constants/orcamentos";


const TIPO_PRECO_LABEL = {
  FIXO:
    "Fixo",

  AVALIACAO:
    "Avaliação",
};


const mapaCampos = {
  detail:
    "Mensagem do Sistema",

  non_field_errors:
    "Atenção",

  itens:
    "Itens do orçamento",

  id:
    "Item",

  parecer_tecnico:
    "Avaliação técnica",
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
        titulo: "Erro",
        msg: erro,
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
              titulo: "Erro",
              msg:
                "Erro desconhecido.",
            },
          ]
    );
  }


  return [
    {
      titulo: "Erro",
      msg:
        "Ocorreu um erro inesperado.",
    },
  ];
}


function formatarEnderecoExecucao(
  orcamento
) {
  if (!orcamento) {
    return "-";
  }

  return [
    orcamento.logradouro_execucao,

    orcamento.numero_execucao
      ? `Nº ${orcamento.numero_execucao}`
      : "",

    orcamento.complemento_execucao,

    orcamento.bairro_execucao
      ? `Bairro: ${orcamento.bairro_execucao}`
      : "",

    orcamento.cidade_execucao &&
    orcamento.estado_execucao
      ? `${orcamento.cidade_execucao}/${orcamento.estado_execucao}`
      : (
          orcamento.cidade_execucao ||
          orcamento.estado_execucao ||
          ""
        ),

    orcamento.cep_execucao
      ? `CEP: ${orcamento.cep_execucao}`
      : "",
  ]
    .filter(Boolean)
    .join(", ") || "-";
}


function formatarTipoPreco(
  tipoPreco
) {
  return (
    TIPO_PRECO_LABEL[
      tipoPreco
    ] ||
    tipoPreco ||
    "-"
  );
}


function formatarQuantidade(
  item
) {
  if (
    item?.tipo_preco ===
    "AVALIACAO"
  ) {
    return "-";
  }

  if (
    item?.quantidade ===
      null ||
    item?.quantidade ===
      undefined ||
    item?.quantidade ===
      ""
  ) {
    return "-";
  }

  const quantidade =
    Number(
      item.quantidade
    );

  if (
    Number.isNaN(
      quantidade
    )
  ) {
    return item.quantidade;
  }

  return quantidade.toLocaleString(
    "pt-BR",
    {
      maximumFractionDigits: 2,
    }
  );
}


export default function AvaliacaoTecnicaForm({
  onSubmit,
  defaultValues,
  voltarPara = "/orcamentos",
}) {
  const navigate =
    useNavigate();

  const { usuario } = useAuth();


  /*
   * Os pareceres ainda não foram
   * persistidos.
   *
   * São mantidos localmente até a
   * conclusão integral da avaliação.
   *
   * {
   *   [idItem]: "parecer..."
   * }
   */
  const [
    pareceres,
    setPareceres,
  ] = useState({});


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


  const itens = useMemo(
    () => (Array.isArray(defaultValues?.itens) ? defaultValues.itens : []),
    [defaultValues?.itens],
  );


  const itensAvaliacao =
    useMemo(
      () =>
        itens.filter(
          (item) =>
            item.tipo_preco ===
            "AVALIACAO"
        ),
      [
        itens,
      ]
    );


  const mensagensErro =
    extrairErros(
      erroServidor
    );


  function abrirAvaliacao(
    item
  ) {
    setItemSelecionado(
      item
    );
  }


  function fecharAvaliacao() {
    setItemSelecionado(
      null
    );
  }


  function confirmarAvaliacao(
    dados
  ) {
    setPareceres(
      (
        pareceresAtuais
      ) => ({
        ...pareceresAtuais,

        [dados.id]:
          dados
            .parecer_tecnico,
      })
    );

    setErroServidor(
      null
    );

    fecharAvaliacao();
  }


  async function handleFormSubmit(
    event
  ) {
    event.preventDefault();

    setErroServidor(
      null
    );


    /*
     * Validação de UX.
     *
     * O backend continua sendo
     * autoridade final.
     */
    const itensPendentes =
      itensAvaliacao.filter(
        (item) =>
          !pareceres[item.id]
            ?.trim()
      );


    if (
      itensPendentes.length >
      0
    ) {
      setErroServidor({
        itens:
          "Todos os itens sob avaliação devem possuir parecer técnico antes da conclusão.",
      });

      return;
    }


    const payload = {
      itens:
        itensAvaliacao.map(
          (item) => ({
            id:
              item.id,

            parecer_tecnico:
              pareceres[
                item.id
              ].trim(),
          })
        ),
    };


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


      /*
       * Quem não vê todos os orçamentos deixa de ver este, que saiu da
       * avaliação técnica: vai para a lista, e não para o detalhe.
       */
      const destino = temPermissao(usuario, PERMISSAO.VER_TODOS_ORCAMENTOS)
        ? `/orcamentos/${idDestino}`
        : "/orcamentos";

      navigate(destino, { state: { mensagemSucesso: resultado?.detail } });
    } catch (error) {
      console.error(
        "Erro ao concluir avaliação técnica:",
        error
      );


      if (ehNaoEncontrado(error)) {
        setErroServidor(MENSAGEM_ORCAMENTO_FORA_DO_ACESSO);
      } else if (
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
          "Erro inesperado ao concluir a avaliação técnica."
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
      <ModalAvaliacaoTecnica
        estaAberto={
          Boolean(
            itemSelecionado
          )
        }
        item={
          itemSelecionado
        }
        avaliadorResponsavelNome={
          defaultValues
            ?.avaliador_responsavel_nome
        }
        dataAvaliacao={
          defaultValues
            ?.data_avaliacao
        }
        parecerInicial={
          itemSelecionado
            ? (
                pareceres[
                  itemSelecionado.id
                ] ||
                ""
              )
            : ""
        }
        onFechar={
          fecharAvaliacao
        }
        onConfirmar={
          confirmarAvaliacao
        }
      />


      <form
        onSubmit={
          handleFormSubmit
        }
        className="space-y-6"
      >
        {/* Cabeçalho */}
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Avaliação técnica
            {defaultValues?.id
              ? ` — Orçamento Nº ${defaultValues.id}`
              : ""}
          </h1>
        </div>


        {/* Erros */}
        {mensagensErro.length >
          0 && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md shadow-sm">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className="size-6 text-red-600"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
                  />
                </svg>
              </div>

              <div className="ml-3">
                <h3 className="text-sm font-bold text-red-800">
                  Não foi possível concluir a avaliação técnica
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
            </div>
          </div>
        )}


        {/* Dados do orçamento */}
        <section>
          <h2 className="text-lg font-semibold mb-3 text-gray-700">
            Dados do orçamento
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Cliente */}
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


            {/* Avaliador */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Avaliador responsável
              </label>

              <input
                type="text"
                readOnly
                value={
                  defaultValues
                    ?.avaliador_responsavel_nome ||
                  ""
                }
                className="w-full border border-gray-200 bg-gray-50 text-gray-600 shadow-sm rounded px-3 py-2 text-sm outline-none cursor-not-allowed"
              />
            </div>


            {/* Data */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Data da avaliação
              </label>

              <input
                type="date"
                readOnly
                value={
                  defaultValues
                    ?.data_avaliacao ||
                  ""
                }
                className="w-full border border-gray-200 bg-gray-50 text-gray-600 shadow-sm rounded px-3 py-2 text-sm outline-none cursor-not-allowed"
              />
            </div>


            {/* Local */}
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


            {/* Observações */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">
                Observações da proposta
              </label>

              <textarea
                readOnly
                value={
                  defaultValues
                    ?.observacoes ||
                  ""
                }
                placeholder="Nenhuma observação."
                rows={3}
                className="w-full border border-gray-200 bg-gray-50 text-gray-600 shadow-sm rounded px-3 py-2 text-sm outline-none resize-none cursor-not-allowed"
              />
            </div>
          </div>
        </section>


        {/* Itens */}
        <section className="border-t border-gray-400 pt-4">
          <h2 className="text-lg font-semibold mb-2 text-gray-700">
            Itens do orçamento
          </h2>


          {!itens.length ? (
            <p className="text-sm text-gray-500">
              Nenhum item encontrado.
            </p>
          ) : (
            <div className="overflow-x-auto w-full border border-gray-300 bg-white rounded-lg shadow-sm mt-4">
              <table className="w-full text-sm text-left border-collapse table-fixed min-w-[720px]">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">
                      Serviço
                    </th>

                    <th className="px-4 py-3 font-semibold whitespace-nowrap w-32">
                      Tipo
                    </th>

                    <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-28">
                      Quantidade
                    </th>

                    <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-32">
                      Avaliação
                    </th>

                    <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-24">
                      Ações
                    </th>
                  </tr>
                </thead>


                <tbody>
                  {itens.map(
                    (item) => {
                      const itemAvaliacao =
                        item.tipo_preco ===
                        "AVALIACAO";

                      const possuiParecer =
                        Boolean(
                          pareceres[
                            item.id
                          ]?.trim()
                        );

                      return (
                        <tr
                          key={
                            item.id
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
                            {item.nome_servico ||
                              "-"}
                          </td>


                          <td className="px-4 py-3">
                            {formatarTipoPreco(
                              item.tipo_preco
                            )}
                          </td>


                          <td className="px-4 py-3 text-center">
                            {formatarQuantidade(
                              item
                            )}
                          </td>


                          <td className="px-4 py-3 text-center">
                            {itemAvaliacao ? (
                              <span
                                className={
                                  `inline-flex justify-center px-2 py-1 text-xs font-semibold rounded-lg border ${
                                    possuiParecer
                                      ? "bg-green-100 text-green-700 border-green-200"
                                      : "bg-yellow-100 text-yellow-700 border-yellow-200"
                                  }`
                                }
                              >
                                {possuiParecer
                                  ? "Preenchida"
                                  : "Pendente"}
                              </span>
                            ) : (
                              <span className="text-gray-400">
                                Não se aplica
                              </span>
                            )}
                          </td>


                          <td className="px-4 py-3">
                            <div className="flex items-center justify-center">
                              {itemAvaliacao ? (
                                <button
                                  type="button"
                                  title={
                                    possuiParecer
                                      ? "Editar avaliação"
                                      : "Avaliar item"
                                  }
                                  onClick={() =>
                                    abrirAvaliacao(
                                      item
                                    )
                                  }
                                  disabled={
                                    submetendo
                                  }
                                  className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-full transition-colors focus:bg-blue-100 focus:outline-none flex justify-center items-center disabled:opacity-50 disabled:cursor-not-allowed"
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
                                      d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125"
                                    />
                                  </svg>
                                </button>
                              ) : (
                                <span className="text-gray-400">
                                  -
                                </span>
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


        {/* Rodapé */}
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
              : "Concluir avaliação"}
          </button>
        </div>
      </form>
    </>
  );
}