import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import {
  buscarOrcamento,
  listarAvaliadoresElegiveis,
  reatribuirAvaliador,
  reativarOrcamento,
  aprovarOrcamentoReprovado,
} from "../../api/orcamentos";
import ModalReatribuicaoAvaliador from "../../components/orcamentos/ModalReatribuicaoAvaliador";
import ModalEnvioOrcamento from "../../components/orcamentos/ModalEnvioOrcamento";
import ModalDecisaoOrcamento from "../../components/orcamentos/ModalDecisaoOrcamento";
import ModalReativacaoOrcamento from "../../components/orcamentos/ModalReativacaoOrcamento";
import HistoricoOrcamento from "../../components/orcamentos/HistoricoOrcamento";
import {
  visualizarPdfOrcamento,
  baixarPdfDoOrcamento,
  processarEnvioOrcamento,
  processarDecisaoOrcamento,
  obterMensagemErroOrcamento,
  obterAcoesDisponiveisOrcamento,
} from "../../utils/orcamentoAcoes";
import { PERMISSAO } from "../../constants/permissoes";
import { temPermissao } from "../../utils/permissoes";
import { useMensagemNavegacao } from "../../hooks/useMensagemNavegacao";
import { ehNaoEncontrado } from "../../utils/mensagensErro";
import {
  MENSAGEM_ORCAMENTO_FORA_DO_ACESSO,
  SELO_VENCIDO_CLASSE,
} from "../../constants/orcamentos";
import {
  formatarCep,
  formatarDocumento,
  formatarTelefone,
} from "../../utils/formatacao";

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


const STATUS_ORCAMENTO_CLASSE = {
  RASCUNHO:
    "bg-gray-100 text-gray-700 border-gray-200",

  DEFINICAO_TECNICA:
    "bg-yellow-100 text-yellow-700 border-yellow-200",

  AVALIACAO_TECNICA:
    "bg-amber-100 text-amber-700 border-amber-200",

  PRECIFICACAO:
    "bg-purple-100 text-purple-700 border-purple-200",

  A_ENVIAR:
    "bg-orange-100 text-orange-700 border-orange-200",

  AGUARDANDO_APROVACAO:
    "bg-blue-100 text-blue-700 border-blue-200",

  APROVADO:
    "bg-green-100 text-green-700 border-green-200",

  REPROVADO:
    "bg-red-100 text-red-700 border-red-200",
};


const TIPO_PRECO_LABEL = {
  FIXO: "Fixo",
  AVALIACAO: "Avaliação",
};


const UNIDADE_MEDIDA_LABEL = {
  UNIDADE: "Unidade",
  METRO: "Metro",
  METRO_QUADRADO: "Metro quadrado",
  QUILOMETRO: "Quilômetro",
  HORA: "Hora",
  DIA: "Dia",
  SERVICO_COMPLETO: "Serviço completo",
};


const MOTIVO_RASCUNHO_LABEL = {
  AGUARDANDO_INFORMACOES:
    "Aguardando informações",

  PESQUISA:
    "Pesquisa",

  ANALISE:
    "Análise",

  MONTAGEM_PROPOSTA:
    "Montagem da proposta",

  OUTRO:
    "Outro",
};


const FORMA_ENVIO_LABEL = {
  EMAIL: "E-mail",
  MANUAL: "Manual",
};


const MOTIVO_REPROVACAO_LABEL = {
  PRECO: "Preço",
  PRAZO: "Prazo",
  CONCORRENTE: "Concorrente",
  DESISTENCIA: "Desistência",
  OUTRO: "Outro",
};


function formatarData(valor) {
  if (!valor) {
    return "-";
  }

  /*
   * Evita deslocamento de fuso para campos
   * DateField recebidos como YYYY-MM-DD.
   */
  const dataSomente =
    /^\d{4}-\d{2}-\d{2}$/.test(valor);

  if (dataSomente) {
    const [
      ano,
      mes,
      dia,
    ] = valor.split("-");

    return `${dia}/${mes}/${ano}`;
  }

  const data = new Date(valor);

  if (Number.isNaN(data.getTime())) {
    return valor;
  }

  return new Intl.DateTimeFormat(
    "pt-BR"
  ).format(data);
}


function formatarDataHora(valor) {
  if (!valor) {
    return "-";
  }

  const data = new Date(valor);

  if (Number.isNaN(data.getTime())) {
    return valor;
  }

  return new Intl.DateTimeFormat(
    "pt-BR",
    {
      dateStyle: "short",
      timeStyle: "short",
    }
  ).format(data);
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


function formatarQuantidade(valor) {
  if (
    valor === null ||
    valor === undefined ||
    valor === ""
  ) {
    return "-";
  }

  const valorNumerico = Number(valor);

  if (Number.isNaN(valorNumerico)) {
    return valor;
  }

  return valorNumerico.toLocaleString(
    "pt-BR",
    {
      maximumFractionDigits: 2,
    }
  );
}


function formatarStatus(status) {
  return (
    STATUS_ORCAMENTO_LABEL[
      status
    ] ||
    status ||
    "-"
  );
}


function formatarTipoPreco(tipo) {
  return (
    TIPO_PRECO_LABEL[tipo] ||
    tipo ||
    "-"
  );
}


function formatarUnidadeMedida(
  unidade
) {
  return (
    UNIDADE_MEDIDA_LABEL[
      unidade
    ] ||
    unidade ||
    "-"
  );
}


function obterClienteNome(
  orcamento
) {
  return (
    orcamento?.cliente_nome ||
    orcamento?.cliente_resumo
      ?.nome ||
    "-"
  );
}


function formatarEnderecoExecucao(
  orcamento
) {
  if (!orcamento) {
    return "-";
  }

  /*
   * Durante o RASCUNHO os snapshots
   * ainda não existem.
   *
   * Portanto utilizamos o endereço vivo
   * da FK exposto por endereco_resumo.
   */
  if (
    orcamento.status ===
      "RASCUNHO" &&
    orcamento.endereco_resumo
  ) {
    const endereco =
      orcamento.endereco_resumo;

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
      .join(", ") || "-";
  }


  /*
   * Após sair do RASCUNHO,
   * os snapshots são a fonte oficial.
   */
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
      ? `CEP: ${formatarCep(orcamento.cep_execucao)}`
      : "",
  ]
    .filter(Boolean)
    .join(", ") || "-";
}


function existeValor(valor) {
  return (
    valor !== null &&
    valor !== undefined &&
    valor !== ""
  );
}


function ItemDetalhesModal({
  item,
  onFechar,
}) {
  if (!item) {
    return null;
  }

  const possuiDadosPrecificacao =
    existeValor(
      item.unidade_medida
    ) ||
    existeValor(
      item.quantidade
    ) ||
    existeValor(
      item.preco_unitario
    );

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
      <div className="w-full max-w-2xl max-h-[90vh] md:ml-64 bg-white rounded-lg shadow-xl overflow-y-auto">
        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">
              Detalhes do item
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


          <div className="space-y-5 border border-gray-300 rounded-lg p-4 bg-gray-50">
            <div>
              <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                Serviço
              </span>

              <span className="text-gray-900 font-medium">
                {item.nome_servico || "-"}
              </span>
            </div>


            <div>
              <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                Tipo
              </span>

              <span className="text-gray-900 font-medium">
                {formatarTipoPreco(
                  item.tipo_preco
                )}
              </span>
            </div>


            <div>
              <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                Descrição do serviço
              </span>

              <span className="text-gray-900 font-medium whitespace-pre-wrap">
                {item.descricao_servico || "-"}
              </span>
            </div>


            {possuiDadosPrecificacao && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
                {existeValor(
                  item.unidade_medida
                ) && (
                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                      Unidade
                    </span>

                    <span className="text-gray-900 font-medium">
                      {formatarUnidadeMedida(
                        item.unidade_medida
                      )}
                    </span>
                  </div>
                )}


                {existeValor(
                  item.preco_unitario
                ) && (
                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                      Preço unitário (R$)
                    </span>

                    <span className="text-gray-900 font-medium">
                      {formatarValor(
                        item.preco_unitario
                      )}
                    </span>
                  </div>
                )}


                {existeValor(
                  item.quantidade
                ) && (
                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                      Quantidade
                    </span>

                    <span className="text-gray-900 font-medium">
                      {formatarQuantidade(
                        item.quantidade
                      )}
                    </span>
                  </div>
                )}


                {existeValor(
                  item.subtotal
                ) && (
                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                      Subtotal (R$)
                    </span>

                    <span className="text-gray-900 font-medium">
                      {formatarValor(
                        item.subtotal
                      )}
                    </span>
                  </div>
                )}
              </div>
            )}


            {item.descricao_comercial && (
              <div>
                <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                  Descrição comercial
                </span>

                <span className="text-gray-900 font-medium whitespace-pre-wrap">
                  {item.descricao_comercial}
                </span>
              </div>
            )}


            {item.parecer_tecnico && (
              <div>
                <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                  Parecer técnico
                </span>

                <span className="text-gray-900 font-medium whitespace-pre-wrap">
                  {item.parecer_tecnico}
                </span>
              </div>
            )}


            {item.descricao_valor_zero && (
              <div>
                <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                  Justificativa do valor zero
                </span>

                <span className="text-gray-900 font-medium whitespace-pre-wrap">
                  {
                    item
                      .descricao_valor_zero
                  }
                </span>
              </div>
            )}
          </div>


          <div className="flex justify-end mt-4">
            <button
              type="button"
              onClick={onFechar}
              className="px-4 py-2 border border-gray-300 bg-gray-200 text-gray-600 rounded hover:bg-gray-300 transition-colors text-sm font-medium outline-none focus:bg-gray-300 focus:ring-2 focus:ring-gray-200"
            >
              Voltar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


export default function DetalharOrcamento() {
  const { id } = useParams();

  const { usuario } = useAuth();

  const [
    orcamento,
    setOrcamento,
  ] = useState(null);

  const [
    carregando,
    setCarregando,
  ] = useState(true);

  const [
    erroCarregamento,
    setErroCarregamento,
  ] = useState(null);

  const [
    itemSelecionado,
    setItemSelecionado,
  ] = useState(null);

  const [
    modalReatribuicaoAberto,
    setModalReatribuicaoAberto,
  ] = useState(false);

  const [
    avaliadoresDisponiveis,
    setAvaliadoresDisponiveis,
  ] = useState([]);

  const [
    carregandoAvaliadores,
    setCarregandoAvaliadores,
  ] = useState(false);

  const [
    modalEnvioAberto,
    setModalEnvioAberto,
  ] = useState(false);

  const [
    modalDecisaoAberto,
    setModalDecisaoAberto,
  ] = useState(false);

  const [
    modoDecisao,
    setModoDecisao,
  ] = useState(null);

  const [
    acaoDocumento,
    setAcaoDocumento,
  ] = useState(null);

  const [
    erroAcao,
    setErroAcao,
  ] = useState(null);

  const [sucessoAcao, setSucessoAcao] = useMensagemNavegacao();

  const [tipoReativacao, setTipoReativacao] = useState(null);

  const [abaAtiva, setAbaAtiva] = useState("DETALHES");


  useEffect(() => {
    let montado = true;

    async function carregar() {
      if (!id) {
        setErroCarregamento(
          "ID inválido ou não fornecido."
        );

        setCarregando(false);

        return;
      }

      try {
        setErroCarregamento(
          null
        );

        setCarregando(
          true
        );

        const dados =
          await buscarOrcamento(
            id
          );

        if (montado) {
          setOrcamento(
            dados
          );
        }
      } catch (error) {
        console.error(
          "Erro ao buscar orçamento:",
          error
        );

        if (montado) {
          setErroCarregamento(
            ehNaoEncontrado(error)
              ? MENSAGEM_ORCAMENTO_FORA_DO_ACESSO
              : "Não foi possível carregar os dados do orçamento.",
          );
        }
      } finally {
        if (montado) {
          setCarregando(
            false
          );
        }
      }
    }

    carregar();

    return () => {
      montado = false;
    };
  }, [id]);


  async function visualizarPdf() {
    try {
      setErroAcao(
        null
      );

      setSucessoAcao(null);

      setAcaoDocumento(
        "VISUALIZAR"
      );


      await visualizarPdfOrcamento(
        orcamento.id
      );
    } catch (error) {
       console.error(
        "Erro ao visualizar PDF:",
        error
      );


      setErroAcao(
        obterMensagemErroOrcamento(
          error,
          "Não foi possível visualizar o PDF do orçamento."
        )
      );
    } finally {
      setAcaoDocumento(
        null
      );
    }
  }


  async function baixarPdf() {
    try {
      setErroAcao(
        null
      );

      setSucessoAcao(null);

      setAcaoDocumento(
        "BAIXAR"
      );

      await baixarPdfDoOrcamento(
        orcamento.id
      );
    } catch (error) {
      console.error(
        "Erro ao baixar PDF:",
        error
      );

      setErroAcao(
        obterMensagemErroOrcamento(
          error,
          "Não foi possível baixar o PDF do orçamento."
        )
      );
    } finally {
      setAcaoDocumento(
        null
      );
    }
  }


  async function abrirReatribuicaoAvaliador() {
    try {
      setErroAcao(
        null
      );

      setSucessoAcao(null);

      setCarregandoAvaliadores(
        true
      );

      const dados = await listarAvaliadoresElegiveis();

      setAvaliadoresDisponiveis(Array.isArray(dados) ? dados : []);

      setModalReatribuicaoAberto(
        true
      );
    } catch (error) {
      console.error(
        "Erro ao carregar avaliadores disponíveis:",
        error
      );

      setErroAcao(
        obterMensagemErroOrcamento(
          error,
          "Não foi possível carregar os avaliadores disponíveis."
        )
      );
    } finally {
      setCarregandoAvaliadores(
        false
      );
    }
  }


  async function confirmarReatribuicao(
    dados
  ) {
    const resultado =
      await reatribuirAvaliador(
        orcamento.id,
        dados
      );

    try {
      const dadosAtualizados =
        await buscarOrcamento(
          orcamento.id
        );

      setOrcamento(
        dadosAtualizados
      );
    } catch (error) {
      console.error(
        "Avaliador reatribuído, mas não foi possível recarregar o orçamento:",
        error
      );

      const novoAvaliador =
        avaliadoresDisponiveis.find(
          (avaliador) =>
            Number(
              avaliador.id
            ) ===
            Number(
              dados.avaliador_novo
            )
        );

      setOrcamento(
        (orcamentoAtual) => ({
          ...orcamentoAtual,

          avaliador_responsavel:
            Number(
              dados.avaliador_novo
            ),

          avaliador_responsavel_nome:
            novoAvaliador?.nome ||
            orcamentoAtual
              .avaliador_responsavel_nome,

          data_avaliacao:
            dados.nova_data_avaliacao ||
            orcamentoAtual
              .data_avaliacao,

          quantidade_reatribuicoes_avaliador:
            Number(
              orcamentoAtual
                .quantidade_reatribuicoes_avaliador ||
                0
            ) + 1,
        })
      );
    }

    setSucessoAcao(resultado?.detail || null);

    return resultado;
  }


  async function confirmarEnvio(
    dados
  ) {
    const resultado =
      await processarEnvioOrcamento(
        orcamento.id,
        dados.forma_envio
      );


    /*
     * O envio já foi concluído neste ponto.
     *
     * Tentamos atualizar o detalhe completo
     * para exibir enviado_por_nome e demais
     * informações históricas.
     *
     * Se este segundo GET falhar, não devemos
     * informar falsamente que o envio falhou.
     */
    try {
      const dadosAtualizados =
        await buscarOrcamento(
          orcamento.id
        );

      setOrcamento(
        dadosAtualizados
      );
    } catch (error) {
      console.error(
        "Envio concluído, mas não foi possível recarregar o orçamento:",
        error
      );

      setOrcamento(
        (
          orcamentoAtual
        ) => ({
          ...orcamentoAtual,

          status:
            resultado.status,

          forma_envio:
            resultado.forma_envio,

          email_envio:
            resultado.email_envio,

          enviado_em:
            resultado.enviado_em,
        })
      );
    }

    setSucessoAcao(resultado?.detail || null);

    return resultado;
  }


  function abrirAprovacao() {
    setSucessoAcao(null);

    setModoDecisao(
      "APROVAR"
    );

    setModalDecisaoAberto(
      true
    );
  }


  function abrirReprovacao() {
    setSucessoAcao(null);

    setModoDecisao(
      "REPROVAR"
    );

    setModalDecisaoAberto(
      true
    );
  }


  async function confirmarDecisao({
    tipo,
    dados = {},
  }) {
    const resultado =
      await processarDecisaoOrcamento(
        orcamento.id,
        tipo,
        dados
      );


    try {
      const dadosAtualizados =
        await buscarOrcamento(
          orcamento.id
        );


      setOrcamento(
        dadosAtualizados
      );
    } catch (error) {
      console.error(
        "Decisão registrada, mas não foi possível recarregar o orçamento:",
        error
      );


      setOrcamento(
        (
          orcamentoAtual
        ) => ({
          ...orcamentoAtual,

          status:
            resultado.status,

          decisao_em:
            resultado.decisao_em,

          decisao_registrada_por:
            resultado
              .decisao_registrada_por,

          motivo_reprovacao:
            resultado
              .motivo_reprovacao ||
            "",

          descricao_motivo_reprovacao:
            resultado
              .descricao_motivo_reprovacao ||
            "",
        })
      );
    }

    setSucessoAcao(resultado?.detail || null);

    return resultado;
  }

  function abrirReativacao(tipo) {
    setErroAcao(null);
    setSucessoAcao(null);
    setTipoReativacao(tipo);
  }

  /*
   * As respostas da reativação e da aprovação de um reprovado trazem
   * só id, status e detail, então o detalhe é recarregado. Se o
   * recarregamento falhar, os dados antigos ficam como estão, sem
   * misturar com a resposta, e só o aviso é exibido.
   */
  async function confirmarReativacao({ motivo }) {
    const acao =
      tipoReativacao === "APROVAR_REPROVADO"
        ? aprovarOrcamentoReprovado
        : reativarOrcamento;

    const resultado = await acao(orcamento.id, { motivo });

    try {
      const dadosAtualizados = await buscarOrcamento(orcamento.id);

      setOrcamento(dadosAtualizados);
      setSucessoAcao(resultado?.detail || null);
    } catch (error) {
      console.error(
        "Ação concluída, mas não foi possível recarregar o orçamento:",
        error,
      );

      setErroAcao(
        "A operação foi concluída, mas não foi possível recarregar os dados do orçamento. Atualize a página.",
      );
    }

    return resultado;
  }


  if (carregando) {
    return (
      <div className="max-w-4xl mx-auto p-8 bg-gray-50 border border-gray-300 shadow-xl rounded-lg mt-6 text-center">
        <p className="text-gray-500 text-sm font-bold">
          Carregando orçamento...
        </p>
      </div>
    );
  }


  if (
    erroCarregamento ||
    !orcamento
  ) {
    const mensagem =
      erroCarregamento ||
      "Orçamento não encontrado.";

    return (
      <div className="max-w-4xl mx-auto p-4 bg-gray-50 border border-gray-300 shadow-xl rounded-lg mt-6">
        <div className="flex gap-3">
          <Link
            to="/orcamentos"
            title="Voltar à lista"
            className="inline-flex p-2 mt-2 text-gray-500 bg-gray-100 hover:text-gray-800 hover:bg-gray-200 rounded-full transition-colors focus:bg-gray-200 justify-center items-center"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.0}
              stroke="currentColor"
              className="size-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"
              />
            </svg>
          </Link>
        </div>


        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md shadow-sm mt-2 mb-6">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="size-6 text-red-600 mt-0.5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
                />
              </svg>
            </div>

            <div className="ml-3">
              <p className="mt-1 text-sm font-bold text-red-800">
                {mensagem}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }


  const acoes = obterAcoesDisponiveisOrcamento(orcamento, usuario);
  const podeVerValores = temPermissao(usuario, PERMISSAO.VER_VALORES_ORCAMENTO);
  const podeVerOrdemServico = temPermissao(usuario, PERMISSAO.VER_ORDENS_SERVICO);


  const statusComPdf =
    [
      "A_ENVIAR",
      "AGUARDANDO_APROVACAO",
      "APROVADO",
      "REPROVADO",
    ].includes(
      orcamento.status
    );


  const statusClasse =
    STATUS_ORCAMENTO_CLASSE[
      orcamento.status
    ] ||
    "bg-gray-100 text-gray-700 border-gray-200";


  const possuiDadosDefinicao =
    existeValor(
      orcamento
        .avaliador_responsavel
    ) ||
    existeValor(
      orcamento.data_avaliacao
    );


  const possuiDadosAvaliacao =
    existeValor(
      orcamento
        .avaliacao_realizada_por
    ) ||
    existeValor(
      orcamento
        .avaliacao_concluida_em
    ) ||
    orcamento.itens?.some(
      (item) =>
        Boolean(
          item.parecer_tecnico
        )
    );


  const possuiDadosConclusao =
    existeValor(
      orcamento.concluido_em
    ) ||
    existeValor(
      orcamento.data_validade
    ) ||
    existeValor(
      orcamento.valor_total
    );


  const possuiDadosEnvio =
    existeValor(
      orcamento.forma_envio
    ) ||
    existeValor(
      orcamento.enviado_em
    ) ||
    existeValor(
      orcamento.enviado_por
    ) ||
    existeValor(
      orcamento.email_envio
    );


  const possuiDadosDecisao =
    existeValor(
      orcamento.decisao_em
    ) ||
    existeValor(
      orcamento
        .decisao_registrada_por
    ) ||
    existeValor(
      orcamento
        .motivo_reprovacao
    ) ||
    existeValor(
      orcamento
        .descricao_motivo_reprovacao
    );


  const possuiDadosRascunho =
    existeValor(
      orcamento.motivo_rascunho
    ) ||
    existeValor(
      orcamento
        .descricao_motivo_rascunho
    );


  return (
    <>
      <ItemDetalhesModal
        item={itemSelecionado}
        onFechar={() => setItemSelecionado(null)}
      />

      <ModalReatribuicaoAvaliador
        estaAberto={
          modalReatribuicaoAberto
        }
        onFechar={() => {
          setModalReatribuicaoAberto(
            false
          );
        }}
        onConfirmar={
          confirmarReatribuicao
        }
        orcamento={
          orcamento
        }
        avaliadores={
          avaliadoresDisponiveis
        }
      />

      <ModalEnvioOrcamento
        estaAberto={modalEnvioAberto}
        onFechar={() => setModalEnvioAberto(false)}
        onConfirmar={confirmarEnvio}
        orcamento={orcamento}
      />

      <ModalDecisaoOrcamento
        estaAberto={modalDecisaoAberto}
        onFechar={() => {
          setModalDecisaoAberto(false);
          setModoDecisao(null);
        }}
        onConfirmar={confirmarDecisao}
        orcamento={orcamento}
        modoInicial={modoDecisao || "ESCOLHER"}
      />

      <ModalReativacaoOrcamento
        estaAberto={tipoReativacao !== null}
        onFechar={() => setTipoReativacao(null)}
        onConfirmar={confirmarReativacao}
        orcamento={orcamento}
        tipo={tipoReativacao}
        podePrecificar={temPermissao(usuario, PERMISSAO.PRECIFICAR_ORCAMENTO)}
      />

      <div className="max-w-4xl mx-auto bg-white border border-gray-300 shadow-xl rounded-lg mt-6 overflow-hidden">
        {/* Cabeçalho */}
        <div className="p-6 border-b border-gray-300 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gray-50">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Orçamento Nº{" "}
              {orcamento.id}
            </h1>

            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span className="text-sm font-medium text-gray-500">
                ID: {orcamento.id}
              </span>

              <span
                className={
                  `inline-flex justify-center px-3 py-0.5 text-xs font-semibold rounded-lg border ${statusClasse}`
                }
              >
                {formatarStatus(
                  orcamento.status
                )}
              </span>

              {orcamento.esta_vencido && (
                <span className={`inline-flex justify-center px-3 py-0.5 text-xs font-semibold rounded-lg border ${SELO_VENCIDO_CLASSE}`}>
                  Vencido
                </span>
              )}
            </div>
          </div>


          {/* Ações */}
          <div className="flex flex-wrap gap-2 md:gap-3">
            <Link
              to="/orcamentos"
              title="Voltar à lista"
              className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-200 rounded-full transition-colors outline-none focus:bg-gray-200 flex justify-center items-center"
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
                  d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"
                />
              </svg>
            </Link>


            {(acoes.editarRascunho ||
              acoes.definirTecnica ||
              acoes.precificar) && (
              <div className="w-px h-8 bg-gray-300 mx-1" />
            )}

            {statusComPdf && (
              <div className="w-px h-8 bg-gray-300 mx-1" />
            )}


            {acoes.editarRascunho && (
              <Link
                to={`/orcamentos/${orcamento.id}/editar`}
                state={{
                  voltarPara : `/orcamentos/${orcamento.id}`,
                }}
                title="Continuar edição"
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
                  voltarPara : `/orcamentos/${orcamento.id}`,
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
                  voltarPara:
                    `/orcamentos/${orcamento.id}`,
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

            {acoes.reatribuirAvaliador && (
              <button
                type="button"
                onClick={
                  abrirReatribuicaoAvaliador
                }
                disabled={
                  carregandoAvaliadores
                }
                title={
                  carregandoAvaliadores
                    ? "Carregando avaliadores..."
                    : "Reatribuir avaliador"
                }
                className="p-2 text-purple-600 hover:text-purple-800 hover:bg-purple-100 rounded-full transition-colors focus:bg-purple-100 focus:outline-none flex justify-center items-center disabled:opacity-50 disabled:cursor-not-allowed"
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
                    d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 21v-2a4 4 0 0 1 4 -4h3.5"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M18.42 15.61a2.1 2.1 0 0 1 2.97 2.97l-3.39 3.42h-3v-3l3.42 -3.39"
                  />
                </svg>
              </button>
            )}

            {acoes.precificar && (
              <Link
                to={`/orcamentos/${orcamento.id}/precificacao`}
                state={{ voltarPara: `/orcamentos/${orcamento.id}` }}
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

            {statusComPdf && (
              <button
                type="button"
                onClick={
                  visualizarPdf
                }
                disabled={
                  acaoDocumento !== null
                }
                title="Visualizar PDF"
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
                    d="M14 3v4a1 1 0 0 0 1 1h4"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 12v-7a2 2 0 0 1 2 -2h7l5 5v4"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 18h1.5a1.5 1.5 0 0 0 0 -3h-1.5v6"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M17 18h2"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M20 15h-3v6"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M11 15v6h1a2 2 0 0 0 2 -2v-2a2 2 0 0 0 -2 -2h-1"
                  />
                </svg>
              </button>
            )}

            {statusComPdf && (
              <button
                type="button"
                onClick={
                  baixarPdf
                }
                disabled={
                  acaoDocumento !== null
                }
                title="Baixar PDF"
                className="p-2 text-yellow-600 hover:text-yellow-800 hover:bg-yellow-100 rounded-full transition-colors focus:bg-yellow-100 focus:outline-none flex justify-center items-center disabled:opacity-50 disabled:cursor-not-allowed"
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
                    d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-4.5-6L12 15m0 0-4.5-4.5M12 15V3"
                  />
                </svg>
              </button>
            )}

            {acoes.enviar && (
              <button
                type="button"
                onClick={() => {
                  setSucessoAcao(null);

                  setModalEnvioAberto(
                    true
                  );
                }}
                disabled={
                  orcamento.esta_vencido
                }
                title={
                  orcamento.esta_vencido
                    ? "Orçamento vencido. O envio não pode ser realizado."
                    : "Enviar orçamento"
                }
                className="p-2 text-orange-600 hover:text-orange-800 hover:bg-orange-100 rounded-full transition-colors focus:bg-orange-100 focus:outline-none flex justify-center items-center disabled:opacity-50 disabled:cursor-not-allowed"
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
                    d="M21.75 6.75v10.5A2.25 2.25 0 0 1 19.5 19.5h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0-8.69 5.793a1.875 1.875 0 0 1-2.12 0L2.25 6.75"
                  />
                </svg>
              </button>
            )}

            {acoes.decidir && (
              <button
                type="button"
                onClick={
                  abrirAprovacao
                }
                disabled={
                  orcamento.esta_vencido
                }
                title={
                  orcamento.esta_vencido
                    ? "Orçamento vencido. A decisão não pode ser registrada."
                    : "Aprovar orçamento"
                }
                className="p-2 text-green-600 hover:text-green-800 hover:bg-green-100 rounded-full transition-colors focus:bg-green-100 focus:outline-none flex justify-center items-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.633 10.25c.806 0 1.533-.446 2.031-1.08a9.041 9.041 0 0 1 2.861-2.4c.723-.384 1.35-.956 1.653-1.715a4.498 4.498 0 0 0 .322-1.672V2.75a.75.75 0 0 1 .75-.75 2.25 2.25 0 0 1 2.25 2.25c0 1.152-.26 2.243-.723 3.218-.266.558.107 1.282.725 1.282m0 0h3.126c1.026 0 1.945.694 2.054 1.715.045.422.068.85.068 1.285a11.95 11.95 0 0 1-2.649 7.521c-.388.482-.987.729-1.605.729H13.48c-.483 0-.964-.078-1.423-.23l-3.114-1.04a4.501 4.501 0 0 0-1.423-.23H5.904m10.598-9.75H14.25M5.904 18.5c.083.205.173.405.27.602.197.4-.078.898-.523.898h-.908c-.889 0-1.713-.518-1.972-1.368a12 12 0 0 1-.521-3.507c0-1.553.295-3.036.831-4.398C3.387 9.953 4.167 9.5 5 9.5h1.053c.472 0 .745.556.5.96a8.958 8.958 0 0 0-1.302 4.665c0 1.194.232 2.333.654 3.375Z" />
                </svg>
              </button>
            )}

            {acoes.decidir && (
              <button
                type="button"
                onClick={
                  abrirReprovacao
                }
                disabled={
                  orcamento.esta_vencido
                }
                title={
                  orcamento.esta_vencido
                    ? "Orçamento vencido. A decisão não pode ser registrada."
                    : "Reprovar orçamento"
                }
                className="p-2 text-red-600 hover:text-red-800 hover:bg-red-100 rounded-full transition-colors focus:bg-red-100 focus:outline-none flex justify-center items-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7.498 15.25H4.372c-1.026 0-1.945-.694-2.054-1.715a12.137 12.137 0 0 1-.068-1.285c0-2.848.992-5.464 2.649-7.521C5.287 4.247 5.886 4 6.504 4h4.016a4.5 4.5 0 0 1 1.423.23l3.114 1.04a4.5 4.5 0 0 0 1.423.23h1.294M7.498 15.25c.618 0 .991.724.725 1.282A7.471 7.471 0 0 0 7.5 19.75 2.25 2.25 0 0 0 9.75 22a.75.75 0 0 0 .75-.75v-.633c0-.573.11-1.14.322-1.672.304-.76.93-1.33 1.653-1.715a9.04 9.04 0 0 0 2.86-2.4c.498-.634 1.226-1.08 2.032-1.08h.384m-10.253 1.5H9.7m8.075-9.75c.01.05.027.1.05.148.593 1.2.925 2.55.925 3.977 0 1.487-.36 2.89-.999 4.125m.023-8.25c-.076-.365.183-.75.575-.75h.908c.889 0 1.713.518 1.972 1.368.339 1.11.521 2.287.521 3.507 0 1.553-.295 3.036-.831 4.398-.306.774-1.086 1.227-1.918 1.227h-1.053c-.472 0-.745-.556-.5-.96a8.95 8.95 0 0 0 .303-.54" />
                </svg>
              </button>
            )}

            {acoes.reativar && (
              <button
                type="button"
                onClick={() => abrirReativacao("REATIVAR")}
                title="Reativar orçamento"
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
                    d="M16.023 9.348h4.992V4.356m-2.61 14.038A9 9 0 1 1 21 12"
                  />
                </svg>
              </button>
            )}

            {acoes.aprovarReprovado && (
              <button
                type="button"
                onClick={() => abrirReativacao("APROVAR_REPROVADO")}
                title="Aprovar (cliente voltou atrás)"
                className="p-2 text-green-600 hover:text-green-800 hover:bg-green-100 rounded-full transition-colors focus:bg-green-100 focus:outline-none flex justify-center items-center disabled:opacity-50 disabled:cursor-not-allowed"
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
                    d="M6.633 10.25c.806 0 1.533-.446 2.031-1.08a9.041 9.041 0 0 1 2.861-2.4c.723-.384 1.35-.956 1.653-1.715a4.498 4.498 0 0 0 .322-1.672V2.75a.75.75 0 0 1 .75-.75 2.25 2.25 0 0 1 2.25 2.25c0 1.152-.26 2.243-.723 3.218-.266.558.107 1.282.725 1.282m0 0h3.126c1.026 0 1.945.694 2.054 1.715.045.422.068.85.068 1.285a11.95 11.95 0 0 1-2.649 7.521c-.388.482-.987.729-1.605.729H13.48c-.483 0-.964-.078-1.423-.23l-3.114-1.04a4.501 4.501 0 0 0-1.423-.23H5.904m10.598-9.75H14.25M5.904 18.5c.083.205.173.405.27.602.197.4-.078.898-.523.898h-.908c-.889 0-1.713-.518-1.972-1.368a12 12 0 0 1-.521-3.507c0-1.553.295-3.036.831-4.398C3.387 9.953 4.167 9.5 5 9.5h1.053c.472 0 .745.556.5.96a8.958 8.958 0 0 0-1.302 4.665c0 1.194.232 2.333.654 3.375Z"
                  />
                </svg>
              </button>
            )}
          </div>
        </div>

        {erroAcao && (
          <div className="mx-6 mt-4 bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
            <p className="text-sm font-medium text-red-700">
              {erroAcao}
            </p>
          </div>
        )}

        {sucessoAcao && (
          <div className="mx-6 mt-4 bg-green-50 border-l-4 border-green-500 p-4 rounded-md shadow-sm text-sm font-bold text-green-800 flex justify-between">
            <span>{sucessoAcao}</span>

            <button
              type="button"
              onClick={() => setSucessoAcao(null)}
              className="text-green-700 hover:text-green-900 shrink-0"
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

        {/* Abas */}
        <div className="flex gap-6 px-6 border-b border-gray-300">
          <button
            type="button"
            onClick={() => setAbaAtiva("DETALHES")}
            className={`py-3 text-sm font-semibold border-b-2 -mb-px transition-colors ${
              abaAtiva === "DETALHES"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            Detalhes
          </button>

          <button
            type="button"
            onClick={() => setAbaAtiva("HISTORICO")}
            className={`py-3 text-sm font-semibold border-b-2 -mb-px transition-colors ${
              abaAtiva === "HISTORICO"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            Histórico
          </button>
        </div>

        <div className={abaAtiva === "DETALHES" ? "p-6 space-y-8" : "hidden"}>
          {/* Dados do orçamento */}
          <section>
            <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
              Dados do orçamento
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
              <div>
                <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                  Cliente
                </span>

                <span className="text-gray-900 font-medium">
                  {obterClienteNome(
                    orcamento
                  )}
                </span>
              </div>


              <div>
                <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                  Iniciado em
                </span>

                <span className="text-gray-900 font-medium">
                  {formatarData(
                    orcamento.criado_em
                  )}
                </span>
              </div>


              {orcamento.cliente_documento && (
                <div>
                  <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                    Documento
                  </span>

                  <span className="text-gray-900 font-medium">
                    {formatarDocumento(orcamento.cliente_documento)}
                  </span>
                </div>
              )}


              {orcamento.cliente_telefone && (
                <div>
                  <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                    Telefone
                  </span>

                  <span className="text-gray-900 font-medium">
                    {formatarTelefone(orcamento.cliente_telefone)}
                  </span>
                </div>
              )}


              {orcamento.cliente_email && (
                <div>
                  <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                    E-mail
                  </span>

                  <span className="text-gray-900 font-medium break-all">
                    {
                      orcamento
                        .cliente_email
                    }
                  </span>
                </div>
              )}
            </div>


            <div className="mt-5">
              <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                Observações da proposta
              </span>

              <span className="text-gray-900 font-medium whitespace-pre-wrap">
                {
                  orcamento.observacoes ||
                  "-"
                }
              </span>
            </div>
          </section>


          {/* Local de execução */}
          <section>
            <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
              Local de execução
            </h2>

            <div className="border border-gray-400 rounded-lg p-4 bg-gray-50 shadow-sm shadow-gray-100">
              <p className="text-sm font-medium text-gray-800 break-words">
                {formatarEnderecoExecucao(
                  orcamento
                )}
              </p>
            </div>
          </section>


          {/* Rascunho */}
          {possuiDadosRascunho && (
            <section>
              <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
                Informações do rascunho
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
                {orcamento.motivo_rascunho && (
                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                      Motivo
                    </span>

                    <span className="text-gray-900 font-medium">
                      {
                        MOTIVO_RASCUNHO_LABEL[
                          orcamento
                            .motivo_rascunho
                        ] ||
                        orcamento
                          .motivo_rascunho
                      }
                    </span>
                  </div>
                )}
              </div>


              {orcamento
                .descricao_motivo_rascunho && (
                <div className="mt-5">
                  <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                    Descrição
                  </span>

                  <span className="text-gray-900 font-medium whitespace-pre-wrap">
                    {
                      orcamento
                        .descricao_motivo_rascunho
                    }
                  </span>
                </div>
              )}
            </section>
          )}


          {/* Definição da avaliação */}
          {possuiDadosDefinicao && (
            <section>
              <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
                Definição da avaliação
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
                {existeValor(
                  orcamento
                    .avaliador_responsavel
                ) && (
                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                      Avaliador responsável
                    </span>

                    <span className="text-gray-900 font-medium">
                      {orcamento.avaliador_responsavel_nome || "-"}
                    </span>
                  </div>
                )}


                {orcamento.data_avaliacao && (
                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                      Data da avaliação
                    </span>

                    <span className="text-gray-900 font-medium">
                      {formatarData(
                        orcamento
                          .data_avaliacao
                      )}
                    </span>
                  </div>
                )}


                {orcamento
                  .quantidade_reatribuicoes_avaliador >
                  0 && (
                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                      Reatribuições do avaliador
                    </span>

                    <span className="text-gray-900 font-medium">
                      {
                        orcamento
                          .quantidade_reatribuicoes_avaliador
                      }
                    </span>
                  </div>
                )}
              </div>
            </section>
          )}


          {/* Avaliação técnica */}
          {possuiDadosAvaliacao && (
            <section>
              <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
                Avaliação técnica
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
                {existeValor(
                  orcamento
                    .avaliacao_realizada_por
                ) && (
                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                      Avaliação realizada por
                    </span>

                    <span className="text-gray-900 font-medium">
                      {orcamento.avaliacao_realizada_por_nome || "-"}
                    </span>
                  </div>
                )}


                {orcamento
                  .avaliacao_concluida_em && (
                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                      Avaliação concluída em
                    </span>

                    <span className="text-gray-900 font-medium">
                      {formatarDataHora(
                        orcamento
                          .avaliacao_concluida_em
                      )}
                    </span>
                  </div>
                )}
              </div>
            </section>
          )}


          {/* Itens */}
          <section>
            <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
              Itens do orçamento
            </h2>

            {!orcamento.itens?.length ? (
              <p className="text-sm text-gray-500 italic">
                Nenhum item encontrado.
              </p>
            ) : (
              <div className="overflow-x-auto w-full border border-gray-300 bg-white rounded-lg shadow-sm">
                <table className="w-full text-sm text-left border-collapse table-fixed min-w-[760px]">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 font-semibold whitespace-nowrap">
                        Serviço
                      </th>

                      <th className="px-4 py-3 font-semibold whitespace-nowrap w-28">
                        Tipo
                      </th>

                      {podeVerValores && (
                        <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-28">
                          Preço (R$)
                        </th>
                      )}

                      <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-28">
                        Quantidade
                      </th>

                      {podeVerValores && (
                        <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-28">
                          Subtotal (R$)
                        </th>
                      )}

                      <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-20">
                        Ações
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {orcamento.itens.map(
                      (item) => (
                        <tr
                          key={item.id}
                          className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors"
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


                          <td className="px-4 py-3 truncate max-w-0">
                            {formatarTipoPreco(
                              item.tipo_preco
                            )}
                          </td>


                          {podeVerValores && (
                            <td className="px-4 py-3 text-center truncate max-w-0">
                              {formatarValor(
                                item.preco_unitario
                              )}
                            </td>
                          )}


                          <td className="px-4 py-3 text-center truncate max-w-0">
                            {formatarQuantidade(
                              item.quantidade
                            )}
                          </td>


                          {podeVerValores && (
                            <td className="px-4 py-3 text-center truncate max-w-0">
                              {formatarValor(
                                item.subtotal
                              )}
                            </td>
                          )}


                          <td className="px-4 py-3">
                            <div className="flex items-center justify-center">
                              <button
                                type="button"
                                title="Ver detalhes do item"
                                onClick={() =>
                                  setItemSelecionado(
                                    item
                                  )
                                }
                                className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-full transition-colors focus:bg-blue-100 focus:outline-none flex justify-center items-center"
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
                            </div>
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>


          {/* Conclusão */}
          {possuiDadosConclusao && (
            <section>
              <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
                Conclusão do orçamento
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-y-5 gap-x-6">
                {orcamento.concluido_em && (
                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                      Concluído em
                    </span>

                    <span className="text-gray-900 font-medium">
                      {formatarDataHora(
                        orcamento
                          .concluido_em
                      )}
                    </span>
                  </div>
                )}


                {orcamento.data_validade && (
                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                      Válido até
                    </span>

                    <span className="text-gray-900 font-medium">
                      {formatarData(
                        orcamento
                          .data_validade
                      )}
                    </span>
                  </div>
                )}


                {existeValor(
                  orcamento.valor_total
                ) && (
                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                      Valor total (R$)
                    </span>

                    <span className="text-gray-900 font-semibold">
                      {formatarValor(
                        orcamento
                          .valor_total
                      )}
                    </span>
                  </div>
                )}
              </div>
            </section>
          )}


          {/* Envio */}
          {possuiDadosEnvio && (
            <section>
              <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
                Envio
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
                {orcamento.forma_envio && (
                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                      Forma de envio
                    </span>

                    <span className="text-gray-900 font-medium">
                      {
                        FORMA_ENVIO_LABEL[
                          orcamento
                            .forma_envio
                        ] ||
                        orcamento
                          .forma_envio
                      }
                    </span>
                  </div>
                )}


                {orcamento.enviado_em && (
                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                      Enviado em
                    </span>

                    <span className="text-gray-900 font-medium">
                      {formatarDataHora(
                        orcamento
                          .enviado_em
                      )}
                    </span>
                  </div>
                )}


                {existeValor(
                  orcamento.enviado_por
                ) && (
                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                      Enviado por
                    </span>

                    <span className="text-gray-900 font-medium">
                      {orcamento.enviado_por_nome || "-"}
                    </span>
                  </div>
                )}


                {orcamento.email_envio && (
                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                      E-mail utilizado
                    </span>

                    <span className="text-gray-900 font-medium break-all">
                      {
                        orcamento
                          .email_envio
                      }
                    </span>
                  </div>
                )}
              </div>
            </section>
          )}


          {/* Decisão */}
          {possuiDadosDecisao && (
            <section>
              <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
                Decisão
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
                <div>
                  <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                    Resultado
                  </span>

                  <span className="text-gray-900 font-medium">
                    {formatarStatus(
                      orcamento.status
                    )}
                  </span>
                </div>


                {orcamento.ordem_servico != null && podeVerOrdemServico && (
                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                      Ordem de serviço
                    </span>

                    <Link
                      to={`/ordens-servico/${orcamento.ordem_servico}`}
                      className="text-blue-600 hover:text-blue-800 font-medium transition-colors"
                    >
                      Ver ordem de serviço #{orcamento.ordem_servico}
                    </Link>
                  </div>
                )}


                {orcamento.decisao_em && (
                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                      Decisão registrada em
                    </span>

                    <span className="text-gray-900 font-medium">
                      {formatarDataHora(
                        orcamento
                          .decisao_em
                      )}
                    </span>
                  </div>
                )}


                {existeValor(
                  orcamento
                    .decisao_registrada_por
                ) && (
                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                      Registrada por
                    </span>

                    <span className="text-gray-900 font-medium">
                      {orcamento.decisao_registrada_por_nome || "-"}
                    </span>
                  </div>
                )}


                {orcamento
                  .motivo_reprovacao && (
                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                      Motivo da reprovação
                    </span>

                    <span className="text-gray-900 font-medium">
                      {
                        MOTIVO_REPROVACAO_LABEL[
                          orcamento
                            .motivo_reprovacao
                        ] ||
                        orcamento
                          .motivo_reprovacao
                      }
                    </span>
                  </div>
                )}
              </div>


              {orcamento
                .descricao_motivo_reprovacao && (
                <div className="mt-5">
                  <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                    Descrição do motivo
                  </span>

                  <span className="text-gray-900 font-medium whitespace-pre-wrap">
                    {
                      orcamento
                        .descricao_motivo_reprovacao
                    }
                  </span>
                </div>
              )}
            </section>
          )}
        </div>

        {abaAtiva === "HISTORICO" && (
          <div className="p-6">
            <HistoricoOrcamento orcamento={orcamento} />
          </div>
        )}
      </div>
    </>
  );
}