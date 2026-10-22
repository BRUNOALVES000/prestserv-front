import React from "react";

import Campo from "../comum/Campo";
import { PRIORIDADE_ORDEM_SERVICO_LABEL } from "../../constants/ordensServico";
import { formatarData, formatarDataHora } from "../../utils/formatacao";

export default function SecaoDefinicaoOrdemServico({ ordemServico }) {
  return (
    <section>
      <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
        Definição
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
        <Campo rotulo="Técnico responsável">
          {ordemServico.tecnico_responsavel_nome || "-"}
        </Campo>

        <Campo rotulo="Data prevista">
          {formatarData(ordemServico.data_prevista)}
        </Campo>

        <Campo rotulo="Prioridade">
          {PRIORIDADE_ORDEM_SERVICO_LABEL[ordemServico.prioridade] ||
            ordemServico.prioridade ||
            "-"}
        </Campo>

        <Campo rotulo="Definida em">
          {formatarDataHora(ordemServico.definido_em)}
        </Campo>
      </div>

      <div className="mt-5">
        <Campo
          rotulo="Observações para o técnico"
          classeValor="whitespace-pre-wrap"
        >
          {ordemServico.observacoes_definicao || "-"}
        </Campo>
      </div>
    </section>
  );
}
