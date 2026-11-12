import React from "react";

import Campo from "../comum/Campo";
import { TIPO_PRECO_SERVICO_LABEL } from "../../constants/servicos";
import { UNIDADE_MEDIDA_ITEM_LABEL } from "../../constants/orcamentos";
import { formatarQuantidade } from "../../utils/formatacao";

/*
 * Detalhes de um item da ordem de serviço, com o visual do modal de item do
 * orçamento. A ordem de serviço não recebe preços da API, então o modal não
 * os mostra. Fecha pelo X, por "Voltar" ou pelo clique fora da caixa.
 */
export default function ModalItemOrdemServico({ item, onFechar }) {
  if (!item) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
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
            <Campo rotulo="Serviço">{item.nome_servico || "-"}</Campo>

            <Campo rotulo="Tipo">
              {TIPO_PRECO_SERVICO_LABEL[item.tipo_preco] ||
                item.tipo_preco ||
                "-"}
            </Campo>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
              <Campo rotulo="Unidade">
                {UNIDADE_MEDIDA_ITEM_LABEL[item.unidade_medida] ||
                  item.unidade_medida ||
                  "-"}
              </Campo>

              <Campo rotulo="Quantidade">
                {formatarQuantidade(item.quantidade)}
              </Campo>
            </div>

            {item.descricao_servico && (
              <Campo
                rotulo="Descrição do serviço"
                classeValor="whitespace-pre-wrap"
              >
                {item.descricao_servico}
              </Campo>
            )}

            {item.descricao_comercial && (
              <Campo
                rotulo="Descrição comercial"
                classeValor="whitespace-pre-wrap"
              >
                {item.descricao_comercial}
              </Campo>
            )}

            {item.parecer_tecnico && (
              <Campo rotulo="Parecer técnico" classeValor="whitespace-pre-wrap">
                {item.parecer_tecnico}
              </Campo>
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
