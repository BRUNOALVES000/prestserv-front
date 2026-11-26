import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useForm, useWatch } from "react-hook-form";

import {
  Link,
  useNavigate,
} from "react-router-dom";


import {
  listarClientes,
  buscarCliente,
} from "../../api/clientes";

import {
  listarServicos,
} from "../../api/servicos";

import {
  SelectPesquisa,
} from "../SelectPesquisa";

import ItemOrcamentoModal
  from "./ItemOrcamentoModal";

import {
  ModalRascunho,
} from "./ModalRascunho";

import ModalCadastroCliente from "./ModalCadastroCliente";

import ModalConfirmacao from "../comum/ModalConfirmacao";

import {
  TIPO_PRECO_SERVICO,
  TIPO_PRECO_SERVICO_LABEL,
} from "../../constants/servicos";

import { useAuth } from "../../contexts/AuthContext";
import { PERMISSAO } from "../../constants/permissoes";
import { temPermissao } from "../../utils/permissoes";
import { formatarCep } from "../../utils/formatacao";
import { obterMensagemFalhaGeral } from "../../utils/mensagensErro";


const mapaCampos = {
  detail: "Mensagem do Sistema",
  non_field_errors: "Atenção",

  cliente: "Cliente",
  endereco_cliente: "Local de execução",
  observacoes: "Observações da proposta",

  motivo_rascunho:
    "Justificativa do rascunho",

  descricao_motivo_rascunho:
    "Descrição da justificativa",

  itens: "Itens",
  servico: "Serviço",
  quantidade: "Quantidade",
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

  const quantidade =
    Number(valor);

  if (
    Number.isNaN(
      quantidade
    )
  ) {
    return valor;
  }

  return quantidade.toLocaleString(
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

  const valorNumerico =
    Number(valor);

  if (
    Number.isNaN(
      valorNumerico
    )
  ) {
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


function formatarEndereco(
  endereco
) {
  if (!endereco) {
    return "";
  }

  return [
    endereco.logradouro,

    endereco.numero
      ? `Nº ${endereco.numero}`
      : "",

    endereco.complemento,

    endereco.bairro
      ? `Bairro: ${endereco.bairro}`
      : "",

    endereco.cidade &&
    endereco.estado
      ? `${endereco.cidade}/${endereco.estado}`
      : (
          endereco.cidade ||
          endereco.estado ||
          ""
        ),

    endereco.cep
      ? `CEP: ${formatarCep(endereco.cep)}`
      : "",
  ]
    .filter(Boolean)
    .join(", ");
}


/*
 * Transforma o estado local do item
 * no contrato aceito pelo backend.
 *
 * NOVO AVALIACAO
 * → { servico }
 *
 * NOVO FIXO
 * → { servico, quantidade }
 *
 * AVALIACAO existente
 * → { id }
 *
 * FIXO existente
 * → { id, quantidade }
 */
function montarItemPayload(
  item
) {
  const itemExistente =
    Boolean(item?.id);

  if (
    item?.tipo_preco ===
    TIPO_PRECO_SERVICO.AVALIACAO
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

      quantidade:
        item.quantidade,
    };
  }

  return {
    servico: item.servico,

    quantidade:
      item.quantidade,
  };
}


function calcularSubtotalItem(
  item
) {
  if (
    item?.tipo_preco !==
    TIPO_PRECO_SERVICO.FIXO
  ) {
    return null;
  }

  const quantidade =
    Number(item.quantidade);

  const precoUnitario =
    Number(
      item.preco_unitario
    );

  if (
    Number.isNaN(
      quantidade
    ) ||
    Number.isNaN(
      precoUnitario
    )
  ) {
    return (
      item.subtotal ??
      null
    );
  }

  return (
    quantidade *
    precoUnitario
  );
}


export default function OrcamentoForm({
  onSubmit,
  defaultValues,
  modoEdicao = false,
  voltarPara = "/orcamentos",
}) {
  const navigate =
    useNavigate();

  const { usuario } = useAuth();
  const podeCadastrarCliente = temPermissao(usuario, PERMISSAO.CADASTRAR_CLIENTE);


  const [
    erroServidor,
    setErroServidor,
  ] = useState(null);


  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    getValues,
    control,

    formState: {
      isSubmitting,
    },
  } = useForm({
    mode: "onBlur",

    defaultValues: {
      cliente: "",
      endereco_cliente: "",
      observacoes: "",
      motivo_rascunho: "",
      descricao_motivo_rascunho: "",
    },
  });


  /*
   * Dados do orçamento.
   */
  const [
    itens,
    setItens,
  ] = useState([]);


  /*
   * Dados auxiliares para os selects.
   */
  const [
    clientes,
    setClientes,
  ] = useState([]);

  const [
    clienteDetalhado,
    setClienteDetalhado,
  ] = useState(null);

  const [
    servicos,
    setServicos,
  ] = useState([]);


  /*
   * Controle de carregamento.
   */
  const [
    carregandoOpcoes,
    setCarregandoOpcoes,
  ] = useState(true);

  const [
    carregandoEnderecos,
    setCarregandoEnderecos,
  ] = useState(false);

  const [
    erroOpcoes,
    setErroOpcoes,
  ] = useState(null);


  /*
   * Controle do modal de item.
   *
   * null:
   * → novo item
   *
   * número:
   * → índice do item sendo visualizado
   *   ou editado.
   */
  const [
    modalItemAberto,
    setModalItemAberto,
  ] = useState(false);

  const [
    indiceItemEdicao,
    setIndiceItemEdicao,
  ] = useState(null);


  /*
   * Controle do fluxo de orçamento
   * incompleto.
   */
  const [
    modalRascunhoAberto,
    setModalRascunhoAberto,
  ] = useState(false);

  const [
    payloadPendenteRascunho,
    setPayloadPendenteRascunho,
  ] = useState(null);


  /*
   * A confirmação do ModalRascunho
   * ocorre fora do handleSubmit do RHF.
   *
   * Por isso isSubmitting não controla
   * essa requisição.
   */
  const [
    salvandoRascunho,
    setSalvandoRascunho,
  ] = useState(false);


  /*
   * Controle do cadastro rápido de cliente.
   */
  const [modalClienteAberto, setModalClienteAberto] = useState(false);


  /*
   * Controle da confirmação de remoção de item: o índice do item, ou null
   * com o modal fechado.
   */
  const [indiceItemRemocao, setIndiceItemRemocao] = useState(null);


  const clienteId =
    watch(
      "cliente"
    );

  const enderecoClienteId =
    watch(
      "endereco_cliente"
    );

  const motivoRascunho =
    watch(
      "motivo_rascunho"
    );

  const descricaoMotivoRascunho =
    watch(
      "descricao_motivo_rascunho"
    );

  const observacoes = useWatch({ control, name: "observacoes" });


  /*
   * Estado único utilizado pela
   * interface para bloquear ações
   * durante qualquer tipo de salvamento.
   */
  const salvando =
    isSubmitting ||
    salvandoRascunho;


  /*
   * Carrega os clientes e serviços
   * necessários para montar o formulário.
   */
  useEffect(() => {
    let montado = true;

    async function carregarOpcoes() {
      try {
        setErroOpcoes(
          null
        );

        setCarregandoOpcoes(
          true
        );

        const [
          dadosClientes,
          dadosServicos,
        ] = await Promise.all([
          listarClientes(),
          listarServicos(),
        ]);

        if (!montado) {
          return;
        }

        setClientes(
          Array.isArray(
            dadosClientes
          )
            ? dadosClientes
            : []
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
          "Erro ao carregar opções do orçamento:",
          error
        );

        if (montado) {
          setErroOpcoes(
            "Não foi possível carregar clientes e serviços."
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


  /*
   * Carrega os dados recebidos na edição
   * do RASCUNHO.
   *
   * Mantemos:
   * - cliente;
   * - endereço;
   * - observações;
   * - motivo atual;
   * - descrição do motivo;
   * - composição dos itens.
   */
  useEffect(() => {
    if (!defaultValues) {
      return;
    }

    reset({
      cliente:
        defaultValues
          .cliente ??
        "",

      endereco_cliente:
        defaultValues
          .endereco_cliente ??
        "",

      observacoes:
        defaultValues
          .observacoes ||
        "",

      motivo_rascunho:
        defaultValues
          .motivo_rascunho ||
        "",

      descricao_motivo_rascunho:
        defaultValues
          .descricao_motivo_rascunho ||
        "",
    });

    setItens(
      Array.isArray(
        defaultValues.itens
      )
        ? defaultValues
            .itens
            .map(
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


  /*
   * Na edição precisamos carregar
   * o cliente completo para obter
   * seus endereços.
   *
   * Não usamos selecionarCliente()
   * aqui porque essa função limpa
   * endereco_cliente propositalmente
   * quando o usuário troca de cliente.
   */
  useEffect(() => {
    let montado = true;

    async function carregarClienteInicial() {
      const idCliente =
        defaultValues
          ?.cliente;

      if (!idCliente) {
        return;
      }

      try {
        setCarregandoEnderecos(
          true
        );

        const dados =
          await buscarCliente(
            idCliente
          );

        if (montado) {
          setClienteDetalhado(
            dados
          );
          setValue(
            "endereco_cliente",
            defaultValues
              ?.endereco_cliente ??
              ""
          );
        }
      } catch (error) {
        console.error(
          "Erro ao carregar cliente do orçamento:",
          error
        );

        if (montado) {
          setErroOpcoes(
            "Não foi possível carregar os endereços do cliente."
          );
        }
      } finally {
        if (montado) {
          setCarregandoEnderecos(
            false
          );
        }
      }
    }

    carregarClienteInicial();

    return () => {
      montado = false;
    };
  }, [defaultValues?.cliente, defaultValues?.endereco_cliente, setValue]);


  /*
   * Opções de todos os clientes, inclusive os inativos.
   */
  const opcoesClientes = useMemo(() => {
    return clientes.map((cliente) => {
      const ativo = cliente.ativo !== false;
      const rotulo = cliente.telefone
        ? `${cliente.nome} - ${cliente.telefone}`
        : cliente.nome;

      return {
        value: cliente.id,
        label: ativo ? rotulo : `${rotulo} (inativo)`,
        ativo,
      };
    });
  }, [clientes]);


  /*
   * A busca só oferece clientes ativos, porque a API recusa
   * orçamento com cliente inativo. As opções de inativos ficam em
   * opcoesClientes para mostrar o cliente de um rascunho que foi
   * inativado depois. O filtro mantém os mesmos objetos, e assim a
   * busca abre no cliente selecionado.
   */
  const opcoesClientesAtivos = useMemo(() => {
    return opcoesClientes.filter((opcao) => opcao.ativo);
  }, [opcoesClientes]);


  /*
   * O React Select trabalha com o objeto
   * inteiro da opção.
   *
   * O RHF continua armazenando somente
   * o ID do cliente.
   */
  const opcaoClienteSelecionada =
    useMemo(() => {
      return (
        opcoesClientes.find(
          (opcao) =>
            String(
              opcao.value
            ) ===
            String(
              clienteId
            )
        ) ||
        null
      );
    }, [
      opcoesClientes,
      clienteId,
    ]);


  const clienteInativo = opcaoClienteSelecionada?.ativo === false;


  const enderecosCliente =
    Array.isArray(
      clienteDetalhado
        ?.enderecos
    )
      ? clienteDetalhado
          .enderecos
      : [];


  const itemEmEdicao =
    indiceItemEdicao !== null
      ? itens[
          indiceItemEdicao
        ]
      : null;

  const itemRemocao =
    indiceItemRemocao !== null ? itens[indiceItemRemocao] : null;


  const mensagensErro =
    extrairErros(
      erroServidor
    );

  const erroObservacoes = Array.isArray(erroServidor?.observacoes)
    ? erroServidor.observacoes.join(" ")
    : null;


  async function selecionarCliente(
    opcao
  ) {
    const novoClienteId =
      opcao?.value || "";

    setErroServidor(
      null
    );

    setErroOpcoes(
      null
    );


    /*
     * Cliente é controlado pelo
     * SelectPesquisa, mas armazenado
     * dentro do React Hook Form.
     */
    setValue(
      "cliente",
      novoClienteId,
      {
        shouldDirty: true,
      }
    );


    /*
     * Um endereço pertence ao cliente
     * anteriormente selecionado.
     *
     * Ao trocar cliente, ele deixa de
     * ser válido imediatamente.
     */
    setValue(
      "endereco_cliente",
      "",
      {
        shouldDirty: true,
      }
    );

    setClienteDetalhado(
      null
    );


    if (!novoClienteId) {
      return;
    }


    try {
      setCarregandoEnderecos(
        true
      );

      const dados =
        await buscarCliente(
          novoClienteId
        );


      /*
       * Evita aplicar uma resposta antiga
       * caso o usuário tenha selecionado
       * outro cliente enquanto a requisição
       * ainda estava em andamento.
       */
      if (
        String(
          getValues(
            "cliente"
          )
        ) !==
        String(
          novoClienteId
        )
      ) {
        return;
      }

      setClienteDetalhado(
        dados
      );
    } catch (error) {
      console.error(
        "Erro ao carregar cliente:",
        error
      );

      setErroOpcoes(
        "Não foi possível carregar os endereços do cliente."
      );
    } finally {
      setCarregandoEnderecos(
        false
      );
    }
  }


  function abrirCadastroCliente() {
    setModalClienteAberto(true);
  }


  function fecharCadastroCliente() {
    setModalClienteAberto(false);
  }


  /*
   * Cliente cadastrado pelo modal. Ele entra na lista com os mesmos
   * campos da listagem de clientes e já fica selecionado. Os
   * endereços vêm na resposta da criação; com um único endereço, ele
   * já é o local de execução. Roda dentro do envio do formulário de
   * cliente, por isso só atualiza estado.
   */
  function selecionarClienteCadastrado(cliente) {
    const { id, nome, telefone, ativo } = cliente;
    const enderecos = Array.isArray(cliente.enderecos) ? cliente.enderecos : [];
    const enderecoExecucao = enderecos.length === 1 ? enderecos[0].id : "";

    setClientes((clientesAtuais) => [
      ...clientesAtuais,
      { id, nome, telefone, ativo },
    ]);

    setClienteDetalhado(cliente);
    setErroServidor(null);

    setValue("cliente", id, { shouldDirty: true });
    setValue("endereco_cliente", enderecoExecucao, { shouldDirty: true });

    fecharCadastroCliente();
  }


  function abrirNovoItem() {
    setIndiceItemEdicao(
      null
    );

    setModalItemAberto(
      true
    );
  }


  function abrirItem(
    indice
  ) {
    setIndiceItemEdicao(
      indice
    );

    setModalItemAberto(
      true
    );
  }


  function fecharModalItem() {
    setModalItemAberto(
      false
    );

    setIndiceItemEdicao(
      null
    );
  }


  function confirmarItem(
    itemNormalizado
  ) {
    setItens(
      (itensAtuais) => {
        /*
         * Novo item.
         */
        if (
          indiceItemEdicao ===
          null
        ) {
          return [
            ...itensAtuais,
            itemNormalizado,
          ];
        }


        /*
         * Alteração de item já presente
         * na composição local.
         */
        return itensAtuais.map(
          (
            itemAtual,
            indice
          ) =>
            indice ===
            indiceItemEdicao
              ? itemNormalizado
              : itemAtual
        );
      }
    );

    fecharModalItem();

    setErroServidor(
      null
    );
  }


  /*
   * Chamada pelo modal de confirmação da remoção.
   */
  function removerItem(
    indice
  ) {
    setItens(
      (itensAtuais) =>
        itensAtuais.filter(
          (
            _,
            indiceAtual
          ) =>
            indiceAtual !==
            indice
        )
    );

    setErroServidor(
      null
    );
  }


  /*
   * Monta os dados comuns tanto para
   * um orçamento completo quanto para
   * um RASCUNHO.
   */
  function montarPayloadBase(
    dados
  ) {
    return {
      cliente:
        dados.cliente
          ? Number(
              dados.cliente
            )
          : null,

      endereco_cliente:
        dados.endereco_cliente
          ? Number(
              dados
                .endereco_cliente
            )
          : null,

      observacoes:
        dados.observacoes
          ?.trim() ||
        "",

      /*
       * Enviamos a composição sempre.
       *
       * Na edição isso permite ao backend
       * identificar também os itens que
       * foram removidos.
       */
      itens:
        itens.map(
          montarItemPayload
        ),
    };
  }


  /*
   * Centraliza a persistência do
   * orçamento.
   *
   * onSubmit será:
   *
   * criação
   * → criarOrcamento(payload)
   *
   * edição de RASCUNHO
   * → atualizarOrcamentoRascunho(
   *     id,
   *     payload
   *   )
   */
  async function salvarOrcamento(
    payload
  ) {
    try {
      setErroServidor(
        null
      );

      if (
        typeof onSubmit !==
        "function"
      ) {
        throw new Error(
          "Função de submissão do orçamento não informada."
        );
      }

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

      return true;
    } catch (error) {
      console.error(
        "Erro ao salvar orçamento:",
        error
      );

      const falhaGeral =
        obterMensagemFalhaGeral(error);

      if (falhaGeral) {
        setErroServidor(falhaGeral);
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
          "Erro inesperado ao salvar o orçamento."
        );
      }

      return false;
    }
  }


  /*
   * Submissão iniciada pelo botão
   * principal do formulário.
   */
  async function handleFormSubmit(
    dados
  ) {
    setErroServidor(
      null
    );

    const payloadBase =
      montarPayloadBase(
        dados
      );


    const orcamentoCompleto =
      Boolean(
        payloadBase.cliente
      ) &&
      Boolean(
        payloadBase
          .endereco_cliente
      ) &&
      payloadBase.itens.length >
        0;


    /*
     * INCOMPLETO
     *
     * Não fazemos ainda POST/PATCH.
     *
     * Guardamos o estado atual e
     * solicitamos a justificativa.
     */
    if (!orcamentoCompleto) {
      setPayloadPendenteRascunho(
        payloadBase
      );

      setModalRascunhoAberto(
        true
      );

      return;
    }


    /*
     * COMPLETO
     *
     * Se estivermos editando um RASCUNHO
     * que agora foi completado, o motivo
     * anterior deixa de existir.
     */
    setValue(
      "motivo_rascunho",
      ""
    );

    setValue(
      "descricao_motivo_rascunho",
      ""
    );


    await salvarOrcamento({
      ...payloadBase,

      motivo_rascunho:
        "",

      descricao_motivo_rascunho:
        "",
    });
  }


  /*
   * Confirmação realizada dentro do
   * ModalRascunho.
   */
  async function confirmarRascunho(
    dadosRascunho
  ) {
    if (
      !payloadPendenteRascunho
    ) {
      setErroServidor(
        "Não foi possível recuperar os dados do orçamento para salvar o rascunho."
      );

      setModalRascunhoAberto(
        false
      );

      return;
    }


    /*
     * Mantemos motivo e descrição no RHF.
     *
     * Na edição isso preserva os valores
     * atuais.
     *
     * Em caso de erro do backend, também
     * permite reabrir o modal com a
     * justificativa informada.
     */
    setValue(
      "motivo_rascunho",
      dadosRascunho
        .motivo_rascunho
    );

    setValue(
      "descricao_motivo_rascunho",
      dadosRascunho
        .descricao_motivo_rascunho
    );


    const payload = {
      ...payloadPendenteRascunho,

      motivo_rascunho:
        dadosRascunho
          .motivo_rascunho,

      descricao_motivo_rascunho:
        dadosRascunho
          .descricao_motivo_rascunho,
    };


    setSalvandoRascunho(
      true
    );

    const sucesso =
      await salvarOrcamento(
        payload
      );

    setSalvandoRascunho(
      false
    );


    /*
     * Se houver erro, fechamos o modal
     * para exibir o retorno do backend
     * no formulário principal.
     *
     * O motivo permanece no RHF.
     */
    if (!sucesso) {
      setModalRascunhoAberto(
        false
      );

      setPayloadPendenteRascunho(
        null
      );
    }
  }


  function fecharModalRascunho() {
    if (
      salvandoRascunho
    ) {
      return;
    }

    setModalRascunhoAberto(
      false
    );

    setPayloadPendenteRascunho(
      null
    );
  }


  return (
    <>
      <ItemOrcamentoModal
        estaAberto={
          modalItemAberto
        }
        onFechar={
          fecharModalItem
        }
        onConfirmar={
          confirmarItem
        }
        item={
          itemEmEdicao
        }
        servicos={
          servicos
        }
        itensAtuais={
          itens
        }
      />


      <ModalRascunho
        estaAberto={
          modalRascunhoAberto
        }
        onFechar={
          fecharModalRascunho
        }
        onConfirmar={
          confirmarRascunho
        }
        motivoInicial={
          motivoRascunho
        }
        descricaoInicial={
          descricaoMotivoRascunho
        }
        salvando={
          salvandoRascunho
        }
      />


      <ModalCadastroCliente
        estaAberto={modalClienteAberto}
        onFechar={fecharCadastroCliente}
        onCadastrado={selecionarClienteCadastrado}
      />


      <ModalConfirmacao
        estaAberto={indiceItemRemocao !== null}
        titulo="Remover item"
        pergunta={`Remover "${itemRemocao?.nome_servico || "este item"}" do orçamento?`}
        textoBotao="Remover"
        textoBotaoEnviando="Removendo..."
        cor="vermelho"
        onFechar={() => setIndiceItemRemocao(null)}
        onConfirmar={() => removerItem(indiceItemRemocao)}
      />


      <form
        onSubmit={
          handleSubmit(
            handleFormSubmit
          )
        }
        className="space-y-6"
      >
        {/* Campos controlados manualmente */}
        <input
          type="hidden"
          {...register(
            "cliente"
          )}
        />

        <input
          type="hidden"
          {...register(
            "motivo_rascunho"
          )}
        />

        <input
          type="hidden"
          {...register(
            "descricao_motivo_rascunho"
          )}
        />


        {/* Cabeçalho */}
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            {modoEdicao
              ? (
                  defaultValues
                    ?.id
                    ? `Editar orçamento Nº ${defaultValues.id}`
                    : "Editar orçamento"
                )
              : "Novo orçamento"}
          </h1>
        </div>


        {/* Erro ao carregar opções */}
        {erroOpcoes && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md shadow-sm">
            <p className="text-sm font-bold text-red-800">
              {erroOpcoes}
            </p>
          </div>
        )}


        {/* Erros do servidor */}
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
                  Não foi possível salvar o orçamento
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


          <div className="grid grid-cols-1 gap-4">
            {/* Cliente */}
            <div>
              <label className="block text-sm font-medium mb-1">
                <span className="text-red-500">
                  *{" "}
                </span>
                Cliente
              </label>

              <div className="flex items-center gap-1">
                {podeCadastrarCliente && (
                  <button
                    type="button"
                    title="Cadastrar cliente"
                    onClick={abrirCadastroCliente}
                    disabled={carregandoOpcoes || carregandoEnderecos || salvando}
                    className="flex shrink-0 items-center justify-center w-[38px] h-[38px] bg-green-600 text-white rounded hover:bg-green-700 shadow-sm transition-all focus:outline-none focus:bg-green-700 focus:ring-1 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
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
                )}

                <div className="flex-1 min-w-0">
                  <SelectPesquisa
                    options={opcoesClientesAtivos}
                    value={opcaoClienteSelecionada}
                    onChange={selecionarCliente}
                    isDisabled={carregandoOpcoes || salvando}
                    isLoading={carregandoOpcoes}
                    placeholder="Buscar por nome ou telefone..."
                  />
                </div>
              </div>

              {clienteInativo && (
                <p className="text-xs text-amber-700 mt-1">
                  Cliente inativo. Selecione outro cliente para salvar o orçamento.
                </p>
              )}

              <p className="text-xs text-gray-500 mt-1">
                Obrigatório para concluir o orçamento.
              </p>
            </div>


            {/* Local de execução */}
            <div>
              <label className="block text-sm font-medium mb-1">
                <span className="text-red-500">
                  *{" "}
                </span>
                Local de execução
              </label>

              <select
                {...register(
                  "endereco_cliente"
                )}
                value={
                  enderecoClienteId || ""
                }
                disabled={
                  !clienteId ||
                  carregandoEnderecos ||
                  salvando
                }
                className="w-full border border-gray-300 bg-white shadow-sm rounded px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-400 disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed"
              >
                <option value="">
                  {carregandoEnderecos
                    ? "Carregando endereços..."
                    : !clienteId
                    ? "Selecione primeiro um cliente"
                    : "Selecione"}
                </option>

                {enderecosCliente.map(
                  (endereco) => (
                    <option
                      key={
                        endereco.id
                      }
                      value={
                        endereco.id
                      }
                    >
                      {formatarEndereco(
                        endereco
                      )}
                    </option>
                  )
                )}
              </select>

              {clienteId &&
                !carregandoEnderecos &&
                enderecosCliente.length ===
                  0 && (
                  <p className="text-xs text-gray-500 mt-1">
                    O cliente não possui endereços disponíveis.
                  </p>
                )}

              <p className="text-xs text-gray-500 mt-1">
                Obrigatório para concluir o orçamento.
              </p>
            </div>


            {/* Observações */}
            <div>
              <label
                htmlFor="observacoes"
                className="block text-sm font-medium mb-1"
              >
                Observações da proposta
              </label>

              <textarea
                id="observacoes"
                {...register(
                  "observacoes"
                )}
                rows={4}
                maxLength={1000}
                placeholder="Escreva observações gerais que serão apresentadas ao cliente."
                disabled={
                  salvando
                }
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
        </section>


        {/* Itens */}
        <section className="border-t border-gray-400 pt-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-700">
                Itens do orçamento
              </h2>

              <p className="text-xs text-gray-500 mt-1">
                É necessário pelo menos um item para concluir o orçamento.
              </p>
            </div>


            <button
              type="button"
              title="Adicionar item"
              onClick={
                abrirNovoItem
              }
              disabled={
                carregandoOpcoes ||
                salvando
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


          {!itens.length ? (
            <div className="border border-dashed border-gray-300 rounded-lg bg-gray-50 p-6 text-center">
              <p className="text-sm text-gray-500">
                Nenhum item adicionado ao orçamento.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto w-full border border-gray-300 bg-white rounded-lg shadow-sm">
              <table className="w-full text-sm text-left border-collapse table-fixed min-w-[700px]">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">
                      Serviço
                    </th>

                    <th className="px-4 py-3 font-semibold whitespace-nowrap w-28">
                      Tipo
                    </th>

                    <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-28">
                      Quantidade
                    </th>

                    <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-32">
                      Subtotal (R$)
                    </th>

                    <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-24">
                      Ações
                    </th>
                  </tr>
                </thead>


                <tbody>
                  {itens.map(
                    (
                      item,
                      indice
                    ) => {
                      const itemAvaliacao =
                        item.tipo_preco ===
                        TIPO_PRECO_SERVICO.AVALIACAO;

                      const subtotal =
                        calcularSubtotalItem(
                          item
                        );

                      return (
                        <tr
                          key={
                            item.id
                              ? `item-${item.id}`
                              : `novo-${item.servico}`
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


                          <td className="px-4 py-3 truncate max-w-0">
                            {formatarTipoPreco(
                              item.tipo_preco
                            )}
                          </td>


                          <td className="px-4 py-3 text-center truncate max-w-0">
                            {itemAvaliacao
                              ? "-"
                              : formatarQuantidade(
                                  item.quantidade
                                )}
                          </td>


                          <td className="px-4 py-3 text-center truncate max-w-0">
                            {itemAvaliacao
                              ? "-"
                              : formatarValor(
                                  subtotal
                                )}
                          </td>


                          <td className="px-4 py-3">
                            <div className="flex items-center justify-center gap-1">
                              {/* Visualizar AVALIACAO / editar FIXO */}
                              <button
                                type="button"
                                title={
                                  itemAvaliacao
                                    ? "Ver detalhes do item"
                                    : "Editar item"
                                }
                                onClick={() =>
                                  abrirItem(
                                    indice
                                  )
                                }
                                disabled={
                                  salvando
                                }
                                className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-full transition-colors focus:bg-blue-100 focus:outline-none flex justify-center items-center disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {itemAvaliacao ? (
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
                                      d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"
                                    />

                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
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
                                      d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10"
                                    />
                                  </svg>
                                )}
                              </button>


                              {/* Remover */}
                              <button
                                type="button"
                                title="Remover item"
                                onClick={() => setIndiceItemRemocao(indice)}
                                disabled={
                                  salvando
                                }
                                className="p-2 rounded-md flex items-center justify-center transition-colors focus:outline-none focus:ring-1 text-gray-500 hover:bg-red-100 hover:text-red-600 focus:ring-red-400 disabled:opacity-50 disabled:cursor-not-allowed"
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
            to={voltarPara}
            className="px-4 py-2 border border-gray-300 bg-gray-200 text-gray-600 rounded hover:bg-gray-300 transition-colors text-sm font-medium outline-none focus:bg-gray-300 focus:ring-2 focus:ring-gray-200"
          >
            Voltar
          </Link>

          <button
            type="submit"
            disabled={
              salvando ||
              carregandoOpcoes
            }
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium outline-none focus:bg-blue-700 focus:ring-2 focus:ring-blue-500"
          >
            {salvando ? "Salvando..." : modoEdicao ? "Salvar" : "Cadastrar"}
          </button>
        </div>
      </form>
    </>
  );
}