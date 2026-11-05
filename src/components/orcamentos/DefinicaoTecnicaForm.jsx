import React, { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";

import { listarAvaliadoresElegiveis } from "../../api/orcamentos";
import { listarServicos } from "../../api/servicos";

import ItemOrcamentoModal from "./ItemOrcamentoModal";


const TIPO_PRECO_LABEL = {
  FIXO: "Fixo",
  AVALIACAO: "Avaliação",
};


function extrairErros(erro) {
  if (!erro) return [];

  if (typeof erro === "string") {
    return [
      {
        titulo: "Erro",
        msg: erro,
      },
    ];
  }

  const listaErros = [];

  function processarObjeto(obj, prefixo = "") {
    Object.entries(obj).forEach(([campo, valor]) => {
      const titulo = mapaCampos[campo] || campo;
      const tituloFinal = prefixo
        ? `${prefixo} - ${titulo}`
        : titulo;

      if (Array.isArray(valor)) {
        valor.forEach((item, index) => {
          if (
            typeof item === "object" &&
            item !== null
          ) {
            processarObjeto(
              item,
              `${tituloFinal} ${index + 1}`
            );
          } else {
            listaErros.push({
              titulo: tituloFinal,
              msg: item,
            });
          }
        });
      } else if (
        typeof valor === "object" &&
        valor !== null
      ) {
        processarObjeto(
          valor,
          tituloFinal
        );
      } else {
        listaErros.push({
          titulo: tituloFinal,
          msg: String(valor),
        });
      }
    });
  }

  if (typeof erro === "object") {
    processarObjeto(erro);

    return listaErros.length > 0
      ? listaErros
      : [
          {
            titulo: "Erro",
            msg: "Erro desconhecido.",
          },
        ];
  }

  return [
    {
      titulo: "Erro",
      msg: "Ocorreu um erro inesperado.",
    },
  ];
}


const mapaCampos = {
  detail: "Mensagem do Sistema",
  non_field_errors: "Atenção",
  cliente: "Cliente",
  avaliador_responsavel: "Avaliador responsável",
  data_avaliacao: "Data da avaliação",
  observacoes: "Observações da proposta",
  itens: "Itens do orçamento",
  servico: "Serviço",
  quantidade: "Quantidade",
};


function formatarData(data) {
  if (!data) {
    return "";
  }

  const dataObj = new Date(data);

  if (Number.isNaN(dataObj.getTime())) {
    return "";
  }

  return dataObj.toLocaleDateString("pt-BR");
}


function formatarEnderecoExecucao(orcamento) {
  if (!orcamento) {
    return "";
  }

  const endereco = [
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
      ? `${orcamento.cidade_execucao}-${orcamento.estado_execucao}`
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
    .join(", ");

  return endereco || "-";
}


function formatarTipoPreco(tipoPreco) {
  return (
    TIPO_PRECO_LABEL[tipoPreco] ||
    tipoPreco ||
    "-"
  );
}


function formatarQuantidade(item) {
  if (item?.tipo_preco === "AVALIACAO") {
    return "-";
  }

  if (
    item?.quantidade === null ||
    item?.quantidade === undefined ||
    item?.quantidade === ""
  ) {
    return "-";
  }

  const quantidade = Number(
    item.quantidade
  );

  if (Number.isNaN(quantidade)) {
    return item.quantidade;
  }

  return quantidade.toLocaleString(
    "pt-BR",
    {
      maximumFractionDigits: 2,
    }
  );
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

  return valorNumerico.toLocaleString(
    "pt-BR",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  );
}


function calcularSubtotalItem(item) {
  if (item?.tipo_preco !== "FIXO") {
    return null;
  }

  const quantidade = Number(
    item?.quantidade
  );

  const precoUnitario = Number(
    item?.preco_unitario
  );

  if (
    !Number.isNaN(quantidade) &&
    !Number.isNaN(precoUnitario)
  ) {
    return quantidade * precoUnitario;
  }

  return item?.subtotal ?? null;
}


function formatarCargo(cargo) {
  switch (cargo) {
    case "TECNICO":
      return "Técnico";

    case "GESTOR":
      return "Gestor";

    case "ATENDENTE":
      return "Atendente";

    default:
      return cargo || "";
  }
}


function montarItemDefinicao(item) {
  const itemExistente = Boolean(
    item?.id
  );

  if (
    item?.tipo_preco ===
    "AVALIACAO"
  ) {
    if (itemExistente) {
      return {
        id: item.id,
      };
    }

    return {
      servico: item.servico,
    };
  }

  if (itemExistente) {
    return {
      id: item.id,
      quantidade: item.quantidade,
    };
  }

  return {
    servico: item.servico,
    quantidade: item.quantidade,
  };
}


function obterDataHoje() {
  const hoje = new Date();

  const ano = hoje.getFullYear();

  const mes = String(
    hoje.getMonth() + 1
  ).padStart(2, "0");

  const dia = String(
    hoje.getDate()
  ).padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
}


export default function DefinicaoTecnicaForm({
  onSubmit,
  defaultValues,
  voltarPara = "/orcamentos",
}) {
  const navigate = useNavigate();

  const [
    itens,
    setItens,
  ] = useState([]);

  const [avaliadoresDisponiveis, setAvaliadoresDisponiveis] = useState([]);

  const [
    servicos,
    setServicos,
  ] = useState([]);

  const [
    carregandoOpcoes,
    setCarregandoOpcoes,
  ] = useState(true);

  const [
    erroServidor,
    setErroServidor,
  ] = useState(null);

  const [
    modalAberto,
    setModalAberto,
  ] = useState(false);

  const [
    indiceItemEmEdicao,
    setIndiceItemEmEdicao,
  ] = useState(null);


  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm({
    mode: "onBlur",
    defaultValues: {
      avaliador_responsavel: "",
      data_avaliacao: "",
      observacoes: "",
    },
  });

  const observacoes = useWatch({ control, name: "observacoes" });


  useEffect(() => {
    if (!defaultValues) {
      return;
    }

    reset({
      avaliador_responsavel:
        defaultValues
          .avaliador_responsavel ||
        "",

      data_avaliacao:
        defaultValues.data_avaliacao ||
        "",

      observacoes: defaultValues.observacoes || "",
    });

    setItens(
      Array.isArray(
        defaultValues.itens
      )
        ? defaultValues.itens.map(
            (item) => ({
              ...item,
            })
          )
        : []
    );
  }, [
    defaultValues,
    reset,
  ]);


  useEffect(() => {
    let montado = true;

    async function carregarOpcoes() {
      try {
        setCarregandoOpcoes(true);

        const [
          dadosAvaliadores,
          dadosServicos,
        ] = await Promise.all([
          listarAvaliadoresElegiveis(),
          listarServicos(),
        ]);

        if (!montado) {
          return;
        }

        setAvaliadoresDisponiveis(
          Array.isArray(dadosAvaliadores) ? dadosAvaliadores : [],
        );

        setServicos(
          Array.isArray(
            dadosServicos
          )
            ? dadosServicos
            : []
        );
      } catch (error) {
        console.error(
          "Erro ao carregar opções da definição técnica:",
          error
        );

        if (montado) {
          setErroServidor(
            "Não foi possível carregar os avaliadores e serviços disponíveis."
          );
        }
      } finally {
        if (montado) {
          setCarregandoOpcoes(
            false
          );
        }
      }
    }

    carregarOpcoes();

    return () => {
      montado = false;
    };
  }, []);


  const servicosDisponiveis =
    useMemo(() => {
      return servicos.filter(
        (servico) =>
          servico?.ativo !== false
      );
    }, [servicos]);


  function abrirModalNovoItem() {
    setIndiceItemEmEdicao(null);
    setModalAberto(true);
  }


  function abrirModalEditarItem(index) {
    setIndiceItemEmEdicao(index);
    setModalAberto(true);
  }


  function fecharModal() {
    setModalAberto(false);
    setIndiceItemEmEdicao(null);
  }


  function confirmarItem(itemAtualizado) {
    if (
      indiceItemEmEdicao === null
    ) {
      setItens(
        (itensAnteriores) => [
          ...itensAnteriores,
          itemAtualizado,
        ]
      );
    } else {
      setItens(
        (itensAnteriores) =>
          itensAnteriores.map(
            (item, index) =>
              index ===
              indiceItemEmEdicao
                ? itemAtualizado
                : item
          )
      );
    }

    fecharModal();
  }


  function removerItem(index) {
    const item = itens[index];

    const nomeServico =
      item?.nome_servico ||
      "este serviço";

    const confirmou =
      window.confirm(
        `Deseja realmente remover o item ${nomeServico} da definição do orçamento?`
      );

    if (!confirmou) {
      return;
    }

    setItens(
      (itensAnteriores) =>
        itensAnteriores.filter(
          (_, itemIndex) =>
            itemIndex !== index
        )
    );
  }


  async function handleFormSubmit(dados) {
    try {
      setErroServidor(null);

      const payload = {
        avaliador_responsavel:
          Number(
            dados
              .avaliador_responsavel
          ),

        data_avaliacao:
          dados.data_avaliacao,

        observacoes: dados.observacoes.trim(),

        itens: itens.map(
          montarItemDefinicao
        ),
      };

      const resultado =
        await onSubmit(payload);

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
        "Erro ao concluir definição técnica:",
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
          "Erro inesperado ao concluir a definição técnica."
        );
      }
    }
  }


  const mensagensErro =
    extrairErros(
      erroServidor
    );

  const erroObservacoes = Array.isArray(erroServidor?.observacoes)
    ? erroServidor.observacoes.join(" ")
    : null;


  const itemEmEdicao =
    indiceItemEmEdicao !== null
      ? itens[
          indiceItemEmEdicao
        ]
      : null;


  return (
    <>
      <ItemOrcamentoModal
        estaAberto={modalAberto}
        onFechar={fecharModal}
        onConfirmar={confirmarItem}
        item={itemEmEdicao}
        servicos={
          servicosDisponiveis
        }
        itensAtuais={itens}
      />


      <form
        onSubmit={handleSubmit(
          handleFormSubmit
        )}
        className="space-y-4"
      >
        {/* Cabeçalho */}
        <div>
          <h1 className="text-2xl font-bold">
            Definição técnica
            {defaultValues?.id
              ? ` — Orçamento Nº ${defaultValues.id}`
              : ""}
          </h1>
        </div>


        {/* Erros */}
        {mensagensErro.length >
          0 && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md shadow-sm mb-6">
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
                  Não foi possível concluir a definição técnica
                </h3>

                <ul className="mt-2 text-sm text-red-700 list-disc list-inside space-y-1">
                  {mensagensErro.map(
                    (
                      item,
                      index
                    ) => (
                      <li key={index}>
                        <strong>
                          {item.titulo}:
                        </strong>{" "}
                        {item.msg}
                      </li>
                    )
                  )}
                </ul>
              </div>
            </div>
          </div>
        )}


        {/* Dados do orçamento */}
        <div>
          <h2 className="text-lg font-semibold mb-2">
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


            {/* Iniciado em */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Iniciado em
              </label>

              <input
                type="text"
                readOnly
                value={formatarData(
                  defaultValues
                    ?.criado_em
                )}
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
                value={formatarEnderecoExecucao(
                  defaultValues
                )}
                title={formatarEnderecoExecucao(
                  defaultValues
                )}
                className="w-full border border-gray-200 bg-gray-50 text-gray-600 shadow-sm rounded px-3 py-2 text-sm outline-none cursor-not-allowed"
              />
            </div>


            {/* Observações */}
            <div className="md:col-span-2">
              <label
                htmlFor="observacoes"
                className="block text-sm font-medium mb-1"
              >
                Observações da proposta
              </label>

              <textarea
                id="observacoes"
                {...register("observacoes")}
                rows={4}
                maxLength={1000}
                placeholder="Escreva observações gerais que serão apresentadas ao cliente."
                disabled={isSubmitting}
                className="w-full border border-gray-300 bg-white shadow-sm rounded px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-400 resize-y disabled:bg-gray-100 disabled:cursor-not-allowed"
              />

              <div className="flex justify-between gap-4 mt-1">
                <div>
                  {erroObservacoes && (
                    <p className="text-red-500 text-xs">{erroObservacoes}</p>
                  )}
                </div>

                <p className="text-xs text-gray-500">
                  {(observacoes || "").length}/1000
                </p>
              </div>
            </div>
          </div>
        </div>


        {/* Definição da avaliação */}
        <div className="border-t border-gray-400 pt-4">
          <h2 className="text-lg font-semibold mb-2">
            Definição da avaliação
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Avaliador */}
            <div>
              <label className="block text-sm font-medium mb-1">
                <span className="text-red-500">
                  *{" "}
                </span>
                Avaliador responsável
              </label>

              <select
                {...register(
                  "avaliador_responsavel",
                  {
                    required:
                      "Campo obrigatório.",
                  }
                )}
                disabled={
                  carregandoOpcoes
                }
                className="w-full border border-gray-300 bg-white shadow-sm rounded px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-400 disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed"
              >
                <option
                  value=""
                  disabled
                >
                  {carregandoOpcoes
                    ? "Carregando..."
                    : "Selecione"}
                </option>

                {avaliadoresDisponiveis.map(
                  (
                    colaborador
                  ) => (
                    <option
                      key={
                        colaborador.id
                      }
                      value={
                        colaborador.id
                      }
                    >
                      {
                        colaborador.nome
                      }
                      {colaborador.cargo
                        ? ` - ${formatarCargo(
                            colaborador.cargo
                          )}`
                        : ""}
                    </option>
                  )
                )}
              </select>

              {errors
                .avaliador_responsavel && (
                <p className="text-red-500 text-xs mt-1">
                  {
                    errors
                      .avaliador_responsavel
                      .message
                  }
                </p>
              )}
            </div>


            {/* Data */}
            <div>
              <label className="block text-sm font-medium mb-1">
                <span className="text-red-500">
                  *{" "}
                </span>
                Data da avaliação
              </label>

              <input
                type="date"
                min={obterDataHoje()}
                {...register(
                  "data_avaliacao",
                  {
                    required:
                      "Campo obrigatório.",

                    validate: (
                      valor
                    ) => {
                      if (!valor) {
                        return true;
                      }

                      return (
                        valor >=
                          obterDataHoje() ||
                        "A data da avaliação não pode estar no passado."
                      );
                    },
                  }
                )}
                className="w-full border border-gray-300 bg-white shadow-sm rounded px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-400"
              />

              {errors
                .data_avaliacao && (
                <p className="text-red-500 text-xs mt-1">
                  {
                    errors
                      .data_avaliacao
                      .message
                  }
                </p>
              )}
            </div>
          </div>
        </div>


        {/* Itens */}
        <div className="border-t border-gray-400 pt-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold">
              Itens do orçamento
            </h2>

            <button
              type="button"
              title="Adicionar item"
              onClick={
                abrirModalNovoItem
              }
              disabled={
                carregandoOpcoes
              }
              className="flex shrink-0 items-center justify-center w-10 h-10 bg-green-600 text-white rounded-full hover:bg-green-700 shadow-md hover:shadow-lg transition-all focus:outline-none focus:bg-green-700 focus:ring-1 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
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
            </button>
          </div>


          {itens.length === 0 ? (
            <p className="text-sm text-gray-500 mt-4">
              Nenhum item adicionado ao orçamento.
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
                      Subtotal (R$)
                    </th>

                    <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-28">
                      Ações
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {itens.map(
                    (
                      item,
                      index
                    ) => (
                      <tr
                        key={
                          item.id
                            ? `item-${item.id}`
                            : `servico-${item.servico}-${index}`
                        }
                        className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors"
                      >
                        <td
                          className="px-4 py-3 truncate max-w-0"
                          title={
                            item.nome_servico ||
                            ""
                          }
                        >
                          {item.nome_servico || "-"}
                        </td>

                        <td className="px-4 py-3 truncate max-w-0">
                          {formatarTipoPreco(
                            item.tipo_preco
                          )}
                        </td>

                        <td className="px-4 py-3 text-center truncate max-w-0">
                          {formatarQuantidade(
                            item
                          )}
                        </td>

                        <td className="px-4 py-3 text-center truncate max-w-0">
                          {item.tipo_preco === "FIXO"
                            ? formatarValor(
                                calcularSubtotalItem(
                                  item
                                )
                              )
                            : "-"}
                        </td>

                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-1">
                            {item.tipo_preco === "AVALIACAO" ? (
                              /*
                               * Item por avaliação não possui
                               * nenhum campo editável nesta etapa.
                               * O modal funciona como visualização.
                               */
                              <button
                                type="button"
                                title="Ver item"
                                onClick={() =>
                                  abrirModalEditarItem(
                                    index
                                  )
                                }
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
                              </button>
                            ) : (
                              /*
                               * Item FIXO permite alterar
                               * quantidade nesta etapa.
                               */
                              <button
                                type="button"
                                title="Editar item"
                                onClick={() =>
                                  abrirModalEditarItem(
                                    index
                                  )
                                }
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
                              </button>
                            )}


                            <button
                              type="button"
                              title="Remover item"
                              onClick={() =>
                                removerItem(
                                  index
                                )
                              }
                              className="p-2 rounded-md flex items-center justify-center transition-colors focus:outline-none focus:ring-1 text-gray-500 hover:bg-red-100 hover:text-red-600 focus:ring-red-400"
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
                          </div>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>


        {/* Botões */}
        <div className="flex justify-end gap-2 pt-2">
          <Link
            to={voltarPara}
            className="px-4 py-2 border border-gray-300 bg-gray-200 text-gray-500 rounded hover:bg-gray-300 transition-colors flex items-center justify-center text-sm font-medium outline-none focus:bg-gray-300 focus:ring-2 focus:ring-gray-200"
          >
            Voltar
          </Link>

          <button
            type="submit"
            disabled={
              isSubmitting ||
              carregandoOpcoes
            }
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors outline-none focus:bg-green-600 focus:ring-2 focus:ring-green-500"
          >
            {isSubmitting
              ? "Concluindo..."
              : "Concluir definição"}
          </button>
        </div>
      </form>
    </>
  );
}