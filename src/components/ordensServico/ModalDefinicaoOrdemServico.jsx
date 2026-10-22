import React, { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import Modal from "../comum/Modal";
import CaixaMensagem from "../comum/CaixaMensagem";
import { listarTecnicosElegiveis } from "../../api/ordensServico";
import { CARGO_COLABORADOR_LABEL } from "../../constants/colaboradores";
import { PRIORIDADE_ORDEM_SERVICO_LABEL } from "../../constants/ordensServico";
import { obterDataAtualLocal } from "../../utils/formatacao";
import { obterMensagemErroOrdemServico } from "../../utils/ordemServicoAcoes";

const TEXTOS_POR_MODO = {
  DEFINIR: {
    titulo: "Definir ordem de serviço",
    textoBotao: "Definir",
    textoBotaoEnviando: "Definindo...",
    mensagemErroPadrao: "Não foi possível definir a ordem de serviço.",
    classeBotao:
      "px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium outline-none focus:bg-blue-700 focus:ring-2 focus:ring-blue-500",
  },

  REDEFINIR: {
    titulo: "Redefinir ordem de serviço",
    textoBotao: "Redefinir",
    textoBotaoEnviando: "Redefinindo...",
    mensagemErroPadrao: "Não foi possível redefinir a ordem de serviço.",
    classeBotao:
      "px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors text-sm font-medium outline-none focus:bg-purple-700 focus:ring-2 focus:ring-purple-200 disabled:opacity-50 disabled:cursor-not-allowed",
  },
};

const CLASSE_CAMPO =
  "w-full border border-gray-300 rounded px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed";

const CLASSE_ROTULO = "block text-sm font-medium text-gray-700 mb-1";

function rotuloTecnico(tecnico) {
  const cargo = CARGO_COLABORADOR_LABEL[tecnico.cargo] || tecnico.cargo;

  return cargo ? `${tecnico.nome} (${cargo})` : tecnico.nome;
}

/*
 * Na redefinição, o técnico e a data vazios mantêm o valor atual e não
 * vão no corpo. A prioridade e as observações já vêm preenchidas e vão
 * sempre: enviadas iguais às atuais, não contam como mudança.
 */
function montarDados(valores, redefinir) {
  const dados = {
    prioridade: valores.prioridade,
    observacoes_definicao: valores.observacoes_definicao.trim(),
  };

  if (valores.tecnico_responsavel) {
    dados.tecnico_responsavel = Number(valores.tecnico_responsavel);
  }

  if (valores.data_prevista) {
    dados.data_prevista = valores.data_prevista;
  }

  if (redefinir) {
    dados.descricao = valores.descricao.trim();
  }

  return dados;
}

function ConteudoModalDefinicao({ onFechar, onConfirmar, ordemServico, modo }) {
  const redefinir = modo === "REDEFINIR";
  const textos = TEXTOS_POR_MODO[modo] || TEXTOS_POR_MODO.DEFINIR;

  const [tecnicos, setTecnicos] = useState(null);
  const [erroTecnicos, setErroTecnicos] = useState(false);
  const [erroEnvio, setErroEnvio] = useState(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      tecnico_responsavel: "",
      data_prevista: redefinir ? ordemServico.data_prevista || "" : "",
      prioridade: ordemServico.prioridade || "NORMAL",
      observacoes_definicao: redefinir
        ? ordemServico.observacoes_definicao || ""
        : "",
      descricao: "",
    },
  });

  const observacoes = useWatch({ control, name: "observacoes_definicao" });
  const descricao = useWatch({ control, name: "descricao" });

  /*
   * A API aplica a cada técnico a regra de elegibilidade da definição.
   */
  useEffect(() => {
    let ativo = true;

    listarTecnicosElegiveis()
      .then((dados) => {
        if (ativo) {
          setTecnicos(Array.isArray(dados) ? dados : []);
        }
      })
      .catch((error) => {
        console.error("Erro ao carregar os técnicos elegíveis:", error);

        if (ativo) {
          setErroTecnicos(true);
        }
      });

    return () => {
      ativo = false;
    };
  }, []);

  const carregandoTecnicos = tecnicos === null && !erroTecnicos;
  const tecnicoAtual = Number(ordemServico.tecnico_responsavel);

  /*
   * Na redefinição, o campo vazio mantém o técnico atual, que sai das opções.
   */
  const opcoesTecnico = (tecnicos || []).filter(
    (tecnico) => !redefinir || Number(tecnico.id) !== tecnicoAtual,
  );

  const tecnicoAtualInelegivel =
    redefinir &&
    Array.isArray(tecnicos) &&
    !tecnicos.some((tecnico) => Number(tecnico.id) === tecnicoAtual);

  /*
   * Sem técnico, não há como definir; na redefinição, o resto ainda muda.
   */
  const semTecnicoParaDefinir =
    !redefinir &&
    (carregandoTecnicos || erroTecnicos || opcoesTecnico.length === 0);

  async function confirmar(valores) {
    setErroEnvio(null);

    try {
      await onConfirmar(montarDados(valores, redefinir));
      onFechar();
    } catch (error) {
      console.error("Erro ao definir a ordem de serviço:", error);

      setErroEnvio(
        obterMensagemErroOrdemServico(error, textos.mensagemErroPadrao, {
          descricao: "Motivo da redefinição",
        }),
      );
    }
  }

  return (
    <Modal
      titulo={textos.titulo}
      subtitulo={`Ordem de serviço Nº ${ordemServico.id}`}
      onFechar={onFechar}
      bloqueado={isSubmitting}
    >
      <form onSubmit={handleSubmit(confirmar)} noValidate>
        <div className="space-y-5">
          {redefinir && (
            <div>
              <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
                Técnico atual
              </span>

              <div className="w-full px-3 py-2 border border-gray-300 rounded bg-gray-100 text-sm text-gray-700">
                {ordemServico.tecnico_responsavel_nome || "-"}
              </div>
            </div>
          )}

          {/* Técnico */}
          <div>
            <label htmlFor="tecnico-responsavel" className={CLASSE_ROTULO}>
              {redefinir ? "Novo técnico" : "Técnico responsável"}
              {!redefinir && <span className="text-red-600"> *</span>}
            </label>

            <select
              id="tecnico-responsavel"
              disabled={isSubmitting || carregandoTecnicos}
              className={CLASSE_CAMPO}
              {...register("tecnico_responsavel", {
                required: redefinir ? false : "Campo obrigatório.",
              })}
            >
              <option value="">
                {carregandoTecnicos
                  ? "Carregando técnicos..."
                  : redefinir
                    ? "Manter o técnico atual"
                    : "Selecione..."}
              </option>

              {opcoesTecnico.map((tecnico) => (
                <option key={tecnico.id} value={tecnico.id}>
                  {rotuloTecnico(tecnico)}
                </option>
              ))}
            </select>

            {errors.tecnico_responsavel && (
              <p className="text-red-500 text-xs mt-1">
                {errors.tecnico_responsavel.message}
              </p>
            )}

            {erroTecnicos && (
              <CaixaMensagem
                className="mt-2"
                titulo="Não foi possível carregar os técnicos elegíveis."
              />
            )}

            {Array.isArray(tecnicos) && opcoesTecnico.length === 0 && (
              <p className="mt-1 text-xs text-gray-500">
                {redefinir
                  ? "Nenhum outro técnico elegível encontrado."
                  : "Nenhum técnico elegível encontrado."}
              </p>
            )}

            {tecnicoAtualInelegivel && (
              <p className="mt-1 text-xs text-amber-700">
                O técnico atual não está mais entre os elegíveis. Para redefinir, escolha outro técnico.
              </p>
            )}
          </div>

          {/* Data prevista */}
          <div>
            <label htmlFor="data-prevista" className={CLASSE_ROTULO}>
              Data prevista
              {!redefinir && <span className="text-red-600"> *</span>}
            </label>

            <input
              id="data-prevista"
              type="date"
              min={redefinir ? undefined : obterDataAtualLocal()}
              disabled={isSubmitting}
              className={CLASSE_CAMPO}
              {...register("data_prevista", {
                required: redefinir ? false : "Campo obrigatório.",
              })}
            />

            {errors.data_prevista && (
              <p className="text-red-500 text-xs mt-1">
                {errors.data_prevista.message}
              </p>
            )}

            {redefinir && (
              <p className="mt-1 text-xs text-gray-500">
                A data atual pode ser mantida, mesmo que já tenha passado. Uma data nova não pode ser anterior a hoje.
              </p>
            )}
          </div>

          {/* Prioridade */}
          <div>
            <label htmlFor="prioridade" className={CLASSE_ROTULO}>
              Prioridade
            </label>

            <select
              id="prioridade"
              disabled={isSubmitting}
              className={CLASSE_CAMPO}
              {...register("prioridade")}
            >
              {Object.entries(PRIORIDADE_ORDEM_SERVICO_LABEL).map(
                ([valor, rotulo]) => (
                  <option key={valor} value={valor}>
                    {rotulo}
                  </option>
                ),
              )}
            </select>
          </div>

          {/* Observações */}
          <div>
            <label htmlFor="observacoes-definicao" className={CLASSE_ROTULO}>
              Observações para o técnico
            </label>

            <textarea
              id="observacoes-definicao"
              rows={3}
              maxLength={1000}
              disabled={isSubmitting}
              placeholder="Instruções para a execução do serviço."
              className={`${CLASSE_CAMPO} resize-y`}
              {...register("observacoes_definicao")}
            />

            <div className="flex justify-end mt-1">
              <span className="text-xs text-gray-500">
                {(observacoes || "").length}/1000
              </span>
            </div>
          </div>

          {/* Motivo da redefinição */}
          {redefinir && (
            <div>
              <label htmlFor="motivo-redefinicao" className={CLASSE_ROTULO}>
                Motivo da redefinição <span className="text-red-600">*</span>
              </label>

              <textarea
                id="motivo-redefinicao"
                rows={3}
                maxLength={500}
                disabled={isSubmitting}
                placeholder="Informe o motivo da redefinição."
                className={`${CLASSE_CAMPO} resize-y`}
                {...register("descricao", {
                  validate: (valor) =>
                    valor.trim() !== "" || "Campo obrigatório.",
                })}
              />

              {errors.descricao && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.descricao.message}
                </p>
              )}

              <div className="flex justify-end mt-1">
                <span className="text-xs text-gray-500">
                  {(descricao || "").length}/500
                </span>
              </div>
            </div>
          )}
        </div>

        {erroEnvio && <CaixaMensagem className="mt-5">{erroEnvio}</CaixaMensagem>}

        {/* Rodapé */}
        <div className="flex justify-end gap-2 mt-5 pt-4 border-t border-gray-300">
          <button
            type="button"
            onClick={onFechar}
            disabled={isSubmitting}
            className="px-4 py-2 border border-gray-300 bg-gray-200 text-gray-600 rounded hover:bg-gray-300 transition-colors text-sm font-medium outline-none focus:bg-gray-300 focus:ring-2 focus:ring-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={isSubmitting || semTecnicoParaDefinir}
            className={textos.classeBotao}
          >
            {isSubmitting ? textos.textoBotaoEnviando : textos.textoBotao}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/*
 * Montado só com o modal aberto: cada abertura começa do zero.
 */
export default function ModalDefinicaoOrdemServico({
  estaAberto,
  onFechar,
  onConfirmar,
  ordemServico = null,
  modo = "DEFINIR",
}) {
  if (!estaAberto || !ordemServico) {
    return null;
  }

  return (
    <ConteudoModalDefinicao
      onFechar={onFechar}
      onConfirmar={onConfirmar}
      ordemServico={ordemServico}
      modo={modo}
    />
  );
}
