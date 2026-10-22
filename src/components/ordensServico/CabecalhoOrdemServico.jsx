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

export default function CabecalhoOrdemServico({ ordemServico }) {
  /*
   * A prioridade só importa enquanto a ordem de serviço está em aberto.
   */
  const urgente =
    ordemServico.prioridade === "URGENTE" &&
    STATUS_EM_ABERTO.includes(ordemServico.status);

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
      <div className="flex flex-wrap gap-2 md:gap-3 w-full md:w-auto">
        <Link
          to="/ordens-servico"
          title="Voltar à lista"
          aria-label="Voltar à lista"
          className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-200 rounded-full transition-colors outline-none focus:bg-gray-200 flex justify-center items-center"
        >
          <IconeAcaoOrdemServico acao="VOLTAR" />
        </Link>
      </div>
    </div>
  );
}
