import React from "react";
import { Link } from "react-router-dom";

import Selo from "../comum/Selo";
import IconeAcaoOrdemServico from "./IconeAcaoOrdemServico";
import {
  STATUS_ORDEM_SERVICO_LABEL,
  STATUS_ORDEM_SERVICO_CLASSE,
  STATUS_EM_ABERTO,
  SELO_URGENTE_CLASSE,
} from "../../constants/ordensServico";

const CLASSE_BOTAO_AZUL =
  "px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium outline-none focus:bg-blue-700 focus:ring-2 focus:ring-blue-500";

const CLASSE_BOTAO_VERDE =
  "px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium outline-none focus:bg-green-700 focus:ring-2 focus:ring-green-500";

/*
 * A ação principal e a pausa de exceção têm texto visível e, no celular,
 * ocupam a linha inteira: o título dos botões de ícone não aparece no
 * toque.
 */
const ACAO_PRINCIPAL = {
  DEFINIR: { texto: "Definir", classe: CLASSE_BOTAO_AZUL },
  INICIAR: { texto: "Iniciar execução", classe: CLASSE_BOTAO_VERDE },
  PAUSAR: { texto: "Pausar", classe: CLASSE_BOTAO_AZUL },
  CONTINUAR: { texto: "Continuar execução", classe: CLASSE_BOTAO_VERDE },
};

export default function CabecalhoOrdemServico({
  ordemServico,
  acoes,
  acaoPrincipal,
  onAcao,
}) {
  /*
   * A prioridade só importa enquanto a ordem de serviço está em aberto.
   */
  const urgente =
    ordemServico.prioridade === "URGENTE" &&
    STATUS_EM_ABERTO.includes(ordemServico.status);

  const principal = ACAO_PRINCIPAL[acaoPrincipal];

  return (
    <div className="p-6 border-b border-gray-300 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gray-50">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Ordem de serviço Nº {ordemServico.id}
        </h1>

        <div className="flex flex-wrap items-center gap-2 mt-2">
          <Selo classe={STATUS_ORDEM_SERVICO_CLASSE[ordemServico.status]}>
            {STATUS_ORDEM_SERVICO_LABEL[ordemServico.status] ||
              ordemServico.status}
          </Selo>

          {urgente && <Selo classe={SELO_URGENTE_CLASSE}>Urgente</Selo>}
        </div>
      </div>

      {/* Ações */}
      <div className="flex flex-wrap items-center gap-2 md:gap-3 w-full md:w-auto">
        <Link
          to="/ordens-servico"
          title="Voltar à lista"
          aria-label="Voltar à lista"
          className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-200 rounded-full transition-colors outline-none focus:bg-gray-200 flex justify-center items-center"
        >
          <IconeAcaoOrdemServico acao="VOLTAR" />
        </Link>

        {acoes.redefinir && (
          <button
            type="button"
            onClick={() => onAcao("REDEFINIR")}
            title="Redefinir ordem de serviço"
            aria-label="Redefinir ordem de serviço"
            className="p-2 text-purple-600 hover:text-purple-800 hover:bg-purple-100 rounded-full transition-colors focus:bg-purple-100 focus:outline-none flex justify-center items-center"
          >
            <IconeAcaoOrdemServico acao="REDEFINIR" />
          </button>
        )}

        {acoes.cancelar && (
          <button
            type="button"
            onClick={() => onAcao("CANCELAR")}
            title="Cancelar ordem de serviço"
            aria-label="Cancelar ordem de serviço"
            className="p-2 text-red-600 hover:text-red-800 hover:bg-red-100 rounded-full transition-colors focus:bg-red-100 focus:outline-none flex justify-center items-center"
          >
            <IconeAcaoOrdemServico acao="CANCELAR" />
          </button>
        )}

        {acoes.pausarExcecao && (
          <button
            type="button"
            onClick={() => onAcao("PAUSAR_EXCECAO")}
            className="w-full sm:w-auto px-4 py-2 border border-gray-300 bg-gray-200 text-gray-600 rounded hover:bg-gray-300 transition-colors text-sm font-medium outline-none focus:bg-gray-300 focus:ring-2 focus:ring-gray-200"
          >
            Pausar (exceção)
          </button>
        )}

        {principal && (
          <button
            type="button"
            onClick={() => onAcao(acaoPrincipal)}
            className={`w-full sm:w-auto ${principal.classe}`}
          >
            {principal.texto}
          </button>
        )}
      </div>
    </div>
  );
}
