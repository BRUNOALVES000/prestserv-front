import React from "react";

import CartaoIndicador from "../comum/CartaoIndicador";
import {
  SELO_ATRASADA_CLASSE,
  STATUS_ORDEM_SERVICO_CLASSE,
  STATUS_ORDEM_SERVICO_LABEL,
} from "../../constants/ordensServico";

const DICA_LISTA = "Abrir a lista de ordens de serviço";

/*
 * As ordens de serviço em aberto por status e as atrasadas, nos dois
 * painéis. Os status seguem a ordem da resposta.
 */
export default function SecaoOrdensServicoInicio({ ordensServico }) {
  return (
    <section>
      <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
        Ordens de serviço
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {(ordensServico.em_aberto_por_status || []).map((item) => (
          <CartaoIndicador
            key={item.status}
            rotulo={STATUS_ORDEM_SERVICO_LABEL[item.status] || item.status}
            classeSelo={STATUS_ORDEM_SERVICO_CLASSE[item.status]}
            valor={item.quantidade}
            destino="/ordens-servico"
            dica={DICA_LISTA}
          />
        ))}

        <CartaoIndicador
          rotulo="Atrasadas"
          classeSelo={SELO_ATRASADA_CLASSE}
          valor={ordensServico.atrasadas}
          destino="/ordens-servico"
          dica={DICA_LISTA}
        />
      </div>

      <p className="mt-2 text-xs text-gray-500">
        Atrasadas são as ordens de serviço que ainda aguardam execução com a data prevista já passada. Elas também contam no status.
      </p>
    </section>
  );
}
