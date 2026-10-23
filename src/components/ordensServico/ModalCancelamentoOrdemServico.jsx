import React, { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import Modal from "../comum/Modal";
import CaixaMensagem from "../comum/CaixaMensagem";
import { obterMensagemErroOrdemServico } from "../../utils/ordemServicoAcoes";

function ConteudoModalCancelamento({ onFechar, onConfirmar, ordemServico }) {
  const [erroEnvio, setErroEnvio] = useState(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { descricao: "" } });

  const descricao = useWatch({ control, name: "descricao" });

  async function confirmar(valores) {
    setErroEnvio(null);

    try {
      await onConfirmar({ descricao: valores.descricao.trim() });

      onFechar();
    } catch (error) {
      console.error("Erro ao cancelar a ordem de serviço:", error);

      setErroEnvio(
        obterMensagemErroOrdemServico(
          error,
          "Não foi possível cancelar a ordem de serviço.",
          { descricao: "Motivo do cancelamento" },
        ),
      );
    }
  }

  return (
    <Modal
      titulo="Cancelar ordem de serviço"
      subtitulo={`Ordem de serviço Nº ${ordemServico.id}`}
      onFechar={onFechar}
      bloqueado={isSubmitting}
    >
      <form onSubmit={handleSubmit(confirmar)} noValidate>
        <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
          <p className="text-sm font-medium text-gray-800">
            O cancelamento encerra a ordem de serviço, e nenhuma outra ação poderá ser feita nela.
          </p>

          <p className="text-sm text-gray-600 mt-2">
            O orçamento de origem continua aprovado.
          </p>
        </div>

        <div className="mt-5">
          <label
            htmlFor="motivo-cancelamento"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Motivo do cancelamento <span className="text-red-600">*</span>
          </label>

          <textarea
            id="motivo-cancelamento"
            rows={4}
            maxLength={500}
            disabled={isSubmitting}
            placeholder="Informe o motivo do cancelamento."
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm resize-y focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
            {...register("descricao", {
              validate: (valor) => valor.trim() !== "" || "Campo obrigatório.",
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

        {erroEnvio && <CaixaMensagem className="mt-5">{erroEnvio}</CaixaMensagem>}

        {/* Rodapé */}
        <div className="flex justify-end gap-2 mt-5 pt-4 border-t border-gray-300">
          <button
            type="button"
            onClick={onFechar}
            disabled={isSubmitting}
            className="px-4 py-2 border border-gray-300 bg-gray-200 text-gray-600 rounded hover:bg-gray-300 transition-colors text-sm font-medium outline-none focus:bg-gray-300 focus:ring-2 focus:ring-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Voltar
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium outline-none focus:bg-red-700 focus:ring-2 focus:ring-red-500"
          >
            {isSubmitting ? "Cancelando..." : "Cancelar OS"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/*
 * O conteúdo só é montado com o modal aberto, para cada abertura começar
 * com o motivo em branco.
 */
export default function ModalCancelamentoOrdemServico({
  estaAberto,
  onFechar,
  onConfirmar,
  ordemServico = null,
}) {
  if (!estaAberto || !ordemServico) {
    return null;
  }

  return (
    <ConteudoModalCancelamento
      onFechar={onFechar}
      onConfirmar={onConfirmar}
      ordemServico={ordemServico}
    />
  );
}
