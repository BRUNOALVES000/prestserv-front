import React, { useEffect, useState } from "react";

import { buscarPreviaReativacao } from "../../api/orcamentos";

import CaixaMensagem from "../comum/CaixaMensagem";

import { obterMensagemFalhaGeral } from "../../utils/mensagensErro";

import {
  STATUS_ORCAMENTO_LABEL,
  STATUS_ORCAMENTO_CLASSE,
  AVISO_REATIVACAO_LABEL,
} from "../../constants/orcamentos";

import {
  formatarData,
  formatarValor,
  formatarQuantidade,
} from "../../utils/formatacao";

const TEXTOS_POR_TIPO = {
  REATIVAR: {
    titulo: "Reativar orçamento",
    rotuloMotivo: "Motivo da reativação",
    placeholderMotivo: "Informe o motivo da reativação.",
    erroMotivoVazio: "Informe o motivo da reativação.",
    tituloErroConfirmacao: "Não foi possível reativar o orçamento.",
    textoBotao: "Reativar",
    textoBotaoEnviando: "Reativando...",
    classeBotao:
      "px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium outline-none focus:bg-blue-700 focus:ring-2 focus:ring-blue-500",
  },

  APROVAR_REPROVADO: {
    titulo: "Aprovar orçamento reprovado",
    rotuloMotivo: "Motivo da aprovação",
    placeholderMotivo: "Informe o motivo da aprovação.",
    erroMotivoVazio: "Informe o motivo da aprovação.",
    tituloErroConfirmacao: "Não foi possível aprovar o orçamento.",
    textoBotao: "Aprovar",
    textoBotaoEnviando: "Aprovando...",
    classeBotao:
      "px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium outline-none focus:bg-green-700 focus:ring-2 focus:ring-green-500",
  },
};

function extrairErros(erro) {
  if (!erro) return [];

  if (typeof erro === "string") {
    return [{ titulo: "Erro", msg: erro }];
  }

  const listaErros = [];

  function processarObjeto(obj, prefixo = "") {
    Object.entries(obj).forEach(([campo, valor]) => {
      const titulo = mapaCampos[campo] || campo;
      const tituloFinal = prefixo ? `${prefixo} - ${titulo}` : titulo;

      if (Array.isArray(valor)) {
        valor.forEach((item, index) => {
          if (typeof item === "object" && item !== null) {
            processarObjeto(item, `${tituloFinal} ${index + 1}`);
          } else {
            listaErros.push({ titulo: tituloFinal, msg: item });
          }
        });
      } else if (typeof valor === "object" && valor !== null) {
        processarObjeto(valor, tituloFinal);
      } else {
        listaErros.push({ titulo: tituloFinal, msg: String(valor) });
      }
    });
  }

  if (typeof erro === "object") {
    processarObjeto(erro);

    return listaErros.length > 0
      ? listaErros
      : [{ titulo: "Erro", msg: "Erro desconhecido." }];
  }

  return [{ titulo: "Erro", msg: "Ocorreu um erro inesperado." }];
}

const mapaCampos = {
  detail: "Mensagem do Sistema",
  non_field_errors: "Atenção",
  cliente: "Cliente",
  motivo: "Motivo",
};

function obterErroServidor(error) {
  const falhaGeral = obterMensagemFalhaGeral(error);

  if (falhaGeral) {
    return falhaGeral;
  }

  if (error?.response?.data) {
    return error.response.data;
  }

  if (error?.message) {
    return error.message;
  }

  return "Ocorreu um erro inesperado.";
}

function CaixaErro({ titulo, erro }) {
  const mensagens = extrairErros(erro);

  if (mensagens.length === 0) {
    return null;
  }

  return (
    <div className="mt-4 bg-red-50 border-l-4 border-red-500 p-3 rounded">
      <p className="text-sm font-bold text-red-800">{titulo}</p>

      <ul className="mt-2 text-sm text-red-700 list-disc list-inside space-y-1">
        {mensagens.map((item, index) => (
          <li key={index}>
            <strong>{item.titulo}:</strong> {item.msg}
          </li>
        ))}
      </ul>
    </div>
  );
}

function SeloStatus({ status }) {
  const classe =
    STATUS_ORCAMENTO_CLASSE[status] ||
    "bg-gray-100 text-gray-700 border-gray-200";

  return (
    <span
      className={`inline-flex justify-center px-3 py-0.5 text-xs font-semibold rounded-lg border ${classe}`}
    >
      {STATUS_ORCAMENTO_LABEL[status] || status || "-"}
    </span>
  );
}

function CampoPrevia({ rotulo, children }) {
  return (
    <div>
      <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
        {rotulo}
      </span>

      <span className="text-gray-900 font-medium">{children}</span>
    </div>
  );
}

function ResumoPrevia({ previa }) {
  /*
   * Na aprovação de um reprovado ainda dentro da
   * validade, a prévia devolve a validade nova igual
   * à atual: nada muda, e o catálogo não é consultado.
   */
  const aprovacaoDireta =
    previa.data_validade_nova === previa.data_validade_atual;

  const mensagem = aprovacaoDireta
    ? "Aprovação direta, sem alteração de valores."
    : previa.precos_alterados
      ? "Os valores serão atualizados."
      : "Só a data da proposta e a validade serão renovadas.";

  const precisaReenviar =
    previa.status_resultante === "A_ENVIAR" &&
    previa.status_atual !== "A_ENVIAR";

  const itensFixos = Array.isArray(previa.itens_fixos)
    ? previa.itens_fixos
    : [];

  const itensAlterados = itensFixos.filter((item) => item.preco_alterado);

  const itensComAviso = itensFixos.filter((item) => Boolean(item.aviso));

  const itensAvaliacao = Array.isArray(previa.itens_avaliacao)
    ? previa.itens_avaliacao
    : [];

  return (
    <div className="space-y-5">
      {/* Mensagem */}
      <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
        <p className="text-sm font-medium text-gray-800">{mensagem}</p>

        {precisaReenviar && (
          <p className="text-sm text-gray-600 mt-2">
            A proposta precisará ser reenviada ao cliente.
          </p>
        )}
      </div>

      {/* Status, valores e validade */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
        <CampoPrevia rotulo="Status atual">
          <SeloStatus status={previa.status_atual} />
        </CampoPrevia>

        <CampoPrevia rotulo="Status após a confirmação">
          <SeloStatus status={previa.status_resultante} />
        </CampoPrevia>

        {!aprovacaoDireta && (
          <>
            <CampoPrevia rotulo="Valor total atual (R$)">
              {formatarValor(previa.valor_total_atual)}
            </CampoPrevia>

            <CampoPrevia rotulo="Novo valor total (R$)">
              {formatarValor(previa.valor_total_novo)}
            </CampoPrevia>

            <CampoPrevia rotulo="Validade atual">
              {formatarData(previa.data_validade_atual)}
            </CampoPrevia>

            <CampoPrevia rotulo="Nova validade">
              {formatarData(previa.data_validade_nova)}
            </CampoPrevia>
          </>
        )}
      </div>

      {/* Itens com preço alterado */}
      {!aprovacaoDireta && itensAlterados.length > 0 && (
        <div>
          <span className="block text-sm font-medium text-gray-700 mb-2">
            Itens com preço alterado
          </span>

          <div className="overflow-x-auto w-full border border-gray-300 bg-white rounded-lg shadow-sm">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">
                    Serviço
                  </th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap text-center">
                    Quantidade
                  </th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap text-center">
                    Preço atual (R$)
                  </th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap text-center">
                    Preço novo (R$)
                  </th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap text-center">
                    Subtotal atual (R$)
                  </th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap text-center">
                    Subtotal novo (R$)
                  </th>
                </tr>
              </thead>

              <tbody>
                {itensAlterados.map((item) => (
                  <tr
                    key={item.id}
                    className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-4 py-3">{item.nome_servico || "-"}</td>
                    <td className="px-4 py-3 text-center">
                      {formatarQuantidade(item.quantidade)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {formatarValor(item.preco_unitario_atual)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {formatarValor(item.preco_unitario_novo)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {formatarValor(item.subtotal_atual)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {formatarValor(item.subtotal_novo)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Itens que mantêm o preço */}
      {!aprovacaoDireta && itensComAviso.length > 0 && (
        <div>
          <span className="block text-sm font-medium text-gray-700 mb-2">
            Itens que mantêm o preço
          </span>

          <div className="overflow-x-auto w-full border border-gray-300 bg-white rounded-lg shadow-sm">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">
                    Serviço
                  </th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap text-center">
                    Preço mantido (R$)
                  </th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">
                    Aviso
                  </th>
                </tr>
              </thead>

              <tbody>
                {itensComAviso.map((item) => (
                  <tr
                    key={item.id}
                    className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-4 py-3">{item.nome_servico || "-"}</td>
                    <td className="px-4 py-3 text-center">
                      {formatarValor(item.preco_unitario_novo)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-amber-700">
                        {AVISO_REATIVACAO_LABEL[item.aviso] || item.aviso}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Itens por avaliação */}
      {!aprovacaoDireta && itensAvaliacao.length > 0 && (
        <div>
          <span className="block text-sm font-medium text-gray-700 mb-2">
            Itens por avaliação (valor mantido)
          </span>

          <div className="overflow-x-auto w-full border border-gray-300 bg-white rounded-lg shadow-sm">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">
                    Serviço
                  </th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap text-center">
                    Quantidade
                  </th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap text-center">
                    Preço (R$)
                  </th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap text-center">
                    Subtotal (R$)
                  </th>
                </tr>
              </thead>

              <tbody>
                {itensAvaliacao.map((item) => (
                  <tr
                    key={item.id}
                    className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-4 py-3">{item.nome_servico || "-"}</td>
                    <td className="px-4 py-3 text-center">
                      {formatarQuantidade(item.quantidade)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {formatarValor(item.preco_unitario)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {formatarValor(item.subtotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-1 text-xs text-gray-500">
            O valor definido na avaliação técnica é mantido. Ao confirmar, você declara que ele continua válido.
          </p>
        </div>
      )}
    </div>
  );
}

/*
 * Conteúdo do modal, montado só enquanto ele está aberto.
 * Assim cada abertura começa com o estado limpo e busca
 * uma prévia nova.
 */
function ConteudoModalReativacao({
  onFechar,
  onConfirmar,
  orcamento,
  tipo,
  podePrecificar,
}) {
  const textos = TEXTOS_POR_TIPO[tipo] || TEXTOS_POR_TIPO.REATIVAR;

  const [previa, setPrevia] = useState(null);
  const [erroPrevia, setErroPrevia] = useState(null);
  const [motivo, setMotivo] = useState("");
  const [erroMotivo, setErroMotivo] = useState(null);
  const [erroConfirmacao, setErroConfirmacao] = useState(null);
  const [submetendo, setSubmetendo] = useState(false);

  /*
   * O estado só muda quando a resposta chega. Se o modal
   * for fechado antes disso, a resposta é descartada.
   */
  useEffect(() => {
    let ativo = true;

    buscarPreviaReativacao(orcamento.id)
      .then((dados) => {
        if (ativo) {
          setPrevia(dados);
        }
      })
      .catch((error) => {
        console.error("Erro ao carregar a prévia:", error);

        if (ativo) {
          setErroPrevia(obterErroServidor(error));
        }
      });

    return () => {
      ativo = false;
    };
  }, [orcamento.id]);

  useEffect(() => {
    function fecharComEscape(event) {
      if (event.key === "Escape" && !submetendo) {
        onFechar();
      }
    }

    document.addEventListener("keydown", fecharComEscape);

    return () => {
      document.removeEventListener("keydown", fecharComEscape);
    };
  }, [submetendo, onFechar]);

  /*
   * A prévia diz se a renovação mantém preço sem respaldo do catálogo. Nesse
   * caso, sem a permissão de precificar, o modal só informa: a confirmação
   * seria recusada pela API.
   */
  const bloqueadoPorPrecificacao =
    previa?.exige_precificacao === true && !podePrecificar;

  async function confirmar() {
    if (bloqueadoPorPrecificacao) {
      return;
    }

    setErroMotivo(null);
    setErroConfirmacao(null);

    const motivoInformado = motivo.trim();

    if (!motivoInformado) {
      setErroMotivo(textos.erroMotivoVazio);
      return;
    }

    if (motivoInformado.length > 500) {
      setErroMotivo("O motivo deve possuir no máximo 500 caracteres.");
      return;
    }

    if (!previa) {
      return;
    }

    try {
      setSubmetendo(true);

      await onConfirmar({ motivo: motivoInformado });

      onFechar();
    } catch (error) {
      console.error("Erro ao confirmar a reativação ou a aprovação:", error);

      setErroConfirmacao(obterErroServidor(error));
      setSubmetendo(false);
    }
  }

  const carregandoPrevia = !previa && !erroPrevia;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submetendo) {
          onFechar();
        }
      }}
    >
      <div className="w-full max-w-3xl max-h-[90vh] md:ml-64 bg-white rounded-lg shadow-xl overflow-y-auto">
        <div className="p-5">
          {/* Cabeçalho */}
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                {textos.titulo}
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                Orçamento Nº {orcamento.id}
              </p>
            </div>

            <button
              type="button"
              onClick={onFechar}
              disabled={submetendo}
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

          {carregandoPrevia && (
            <p className="text-gray-500 text-sm font-bold">
              Carregando prévia...
            </p>
          )}

          {erroPrevia && (
            <CaixaErro
              titulo="Não foi possível carregar a prévia."
              erro={erroPrevia}
            />
          )}

          {previa && (
            <>
              <ResumoPrevia previa={previa} />

              {bloqueadoPorPrecificacao && (
                <CaixaMensagem
                  className="mt-5"
                  titulo="Você não pode confirmar esta renovação."
                >
                  Este orçamento mantém preços que não vêm do catálogo (itens por avaliação ou itens com aviso). Somente quem pode precificar orçamentos pode confirmar a renovação.
                </CaixaMensagem>
              )}

              {/* Motivo */}
              {!bloqueadoPorPrecificacao && (
                <div className="mt-5">
                  <label
                    htmlFor="motivo-reativacao"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    {textos.rotuloMotivo} <span className="text-red-600">*</span>
                  </label>

                  <textarea
                    id="motivo-reativacao"
                    value={motivo}
                    onChange={(event) => {
                      setMotivo(event.target.value);
                      setErroMotivo(null);
                      setErroConfirmacao(null);
                    }}
                    maxLength={500}
                    rows={4}
                    disabled={submetendo}
                    placeholder={textos.placeholderMotivo}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm resize-y focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                  />

                  <div className="flex justify-end mt-1">
                    <span className="text-xs text-gray-500">
                      {motivo.length}/500
                    </span>
                  </div>
                </div>
              )}
            </>
          )}

          {erroMotivo && (
            <div className="mt-4 bg-red-50 border-l-4 border-red-500 p-3 rounded">
              <p className="text-sm font-medium text-red-700">{erroMotivo}</p>
            </div>
          )}

          {erroConfirmacao && (
            <CaixaErro
              titulo={textos.tituloErroConfirmacao}
              erro={erroConfirmacao}
            />
          )}

          {/* Rodapé */}
          <div className="flex justify-end gap-2 mt-5 pt-4 border-t border-gray-300">
            <button
              type="button"
              onClick={onFechar}
              disabled={submetendo}
              className="px-4 py-2 border border-gray-300 bg-gray-200 text-gray-600 rounded hover:bg-gray-300 transition-colors text-sm font-medium outline-none focus:bg-gray-300 focus:ring-2 focus:ring-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancelar
            </button>

            {!bloqueadoPorPrecificacao && (
              <button
                type="button"
                onClick={confirmar}
                disabled={!previa || submetendo}
                className={textos.classeBotao}
              >
                {submetendo ? textos.textoBotaoEnviando : textos.textoBotao}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ModalReativacaoOrcamento({
  estaAberto,
  onFechar,
  onConfirmar,
  orcamento = null,
  tipo = "REATIVAR",
  podePrecificar = false,
}) {
  if (!estaAberto || !orcamento) {
    return null;
  }

  return (
    <ConteudoModalReativacao
      onFechar={onFechar}
      onConfirmar={onConfirmar}
      orcamento={orcamento}
      tipo={tipo}
      podePrecificar={podePrecificar}
    />
  );
}
