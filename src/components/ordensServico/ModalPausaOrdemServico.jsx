import React, { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import Modal from "../comum/Modal";
import CaixaMensagem from "../comum/CaixaMensagem";
import {
  MOTIVO_PAUSA_DICA,
  MOTIVO_PAUSA_LABEL,
} from "../../constants/ordensServico";
import { obterMensagemErroOrdemServico } from "../../utils/ordemServicoAcoes";

const CLASSE_CAMPO =
  "w-full border border-gray-300 rounded px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed";

const CLASSE_ROTULO = "block text-sm font-medium text-gray-700 mb-1";

/*
 * Na pausa do técnico responsável, a descrição só é obrigatória com o
 * motivo Outro. Na pausa de exceção, feita por quem não é o técnico
 * responsável, ela é sempre obrigatória.
 */
function descricaoObrigatoria(excecao, motivo) {
  return excecao || motivo === "OUTRO";
}

function ConteudoModalPausa({ onFechar, onConfirmar, ordemServico, tipo }) {
  const excecao = tipo === "EXCECAO";

  const [erroEnvio, setErroEnvio] = useState(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { motivo_pausa: "", descricao: "" } });

  const motivo = useWatch({ control, name: "motivo_pausa" });
  const descricao = useWatch({ control, name: "descricao" });

  /*
   * A descrição vai sempre no corpo, vazia quando não foi informada: a
   * API aceita o texto vazio, mas não o valor nulo.
   */
  async function confirmar(valores) {
    setErroEnvio(null);

    try {
      await onConfirmar({
        motivo_pausa: valores.motivo_pausa,
        descricao: valores.descricao.trim(),
      });
      onFechar();
    } catch (error) {
      console.error("Erro ao pausar a ordem de serviço:", error);

      setErroEnvio(
        obterMensagemErroOrdemServico(
          error,
          "Não foi possível pausar a ordem de serviço.",
        ),
      );
    }
  }

  return (
    <Modal
      titulo={
        excecao
          ? "Pausar ordem de serviço (exceção)"
          : "Pausar ordem de serviço"
      }
      subtitulo={`Ordem de serviço Nº ${ordemServico.id}`}
      onFechar={onFechar}
      bloqueado={isSubmitting}
    >
      <form onSubmit={handleSubmit(confirmar)} noValidate>
        {excecao && (
          <div className="mb-5 border border-gray-300 rounded-lg p-4 bg-gray-50">
            <p className="text-sm font-medium text-gray-800">
              Você não é o técnico responsável por esta ordem de serviço.
            </p>

            <p className="text-sm text-gray-600 mt-2">
              Use esta pausa quando o técnico não puder pausar. Ela fica registrada no histórico como pausa de exceção, e a descrição é obrigatória.
            </p>
          </div>
        )}

        <div className="space-y-5">
          {/* Motivo */}
          <div>
            <label htmlFor="motivo-pausa" className={CLASSE_ROTULO}>
              Motivo da pausa <span className="text-red-600">*</span>
            </label>

            <select
              id="motivo-pausa"
              disabled={isSubmitting}
              className={CLASSE_CAMPO}
              {...register("motivo_pausa", { required: "Campo obrigatório." })}
            >
              <option value="">Selecione...</option>

              {Object.entries(MOTIVO_PAUSA_LABEL).map(([valor, rotulo]) => (
                <option key={valor} value={valor}>
                  {rotulo}
                </option>
              ))}
            </select>

            {errors.motivo_pausa && (
              <p className="text-red-500 text-xs mt-1">
                {errors.motivo_pausa.message}
              </p>
            )}

            {MOTIVO_PAUSA_DICA[motivo] && (
              <p className="mt-1 text-xs text-gray-500">
                {MOTIVO_PAUSA_DICA[motivo]}
              </p>
            )}
          </div>

          {/* Descrição */}
          <div>
            <label htmlFor="descricao-pausa" className={CLASSE_ROTULO}>
              Descrição
              {descricaoObrigatoria(excecao, motivo) && (
                <span className="text-red-600"> *</span>
              )}
            </label>

            <textarea
              id="descricao-pausa"
              rows={4}
              maxLength={500}
              disabled={isSubmitting}
              placeholder="Descreva o motivo da pausa."
              className={`${CLASSE_CAMPO} resize-y`}
              {...register("descricao", {
                validate: (valor, valores) =>
                  !descricaoObrigatoria(excecao, valores.motivo_pausa) ||
                  valor.trim() !== "" ||
                  "Campo obrigatório.",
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
            disabled={isSubmitting}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium outline-none focus:bg-blue-700 focus:ring-2 focus:ring-blue-500"
          >
            {isSubmitting ? "Pausando..." : "Pausar"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/*
 * Montado só com o modal aberto: cada abertura começa do zero. O tipo diz
 * o caminho da pausa: TECNICO, pelo técnico responsável, ou EXCECAO, pelo
 * gestor que não é o técnico responsável.
 */
export default function ModalPausaOrdemServico({
  estaAberto,
  onFechar,
  onConfirmar,
  ordemServico = null,
  tipo = "TECNICO",
}) {
  if (!estaAberto || !ordemServico) {
    return null;
  }

  return (
    <ConteudoModalPausa
      onFechar={onFechar}
      onConfirmar={onConfirmar}
      ordemServico={ordemServico}
      tipo={tipo}
    />
  );
}
