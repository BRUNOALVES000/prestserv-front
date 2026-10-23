import React from "react";

import Campo from "../comum/Campo";
import { formatarDataHora } from "../../utils/formatacao";

export default function SecaoCancelamentoOrdemServico({ ordemServico }) {
  return (
    <section>
      <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
        Cancelamento
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
        <Campo rotulo="Cancelada em">
          {formatarDataHora(ordemServico.cancelado_em)}
        </Campo>

        <Campo rotulo="Cancelada por">
          {ordemServico.cancelado_por_nome || "-"}
        </Campo>
      </div>

      <div className="mt-5">
        <Campo rotulo="Motivo" classeValor="whitespace-pre-wrap">
          {ordemServico.motivo_cancelamento || "-"}
        </Campo>
      </div>
    </section>
  );
}
