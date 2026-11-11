import React from "react";

import CartaoIndicador from "../comum/CartaoIndicador";
import SecaoOrdensServicoInicio from "./SecaoOrdensServicoInicio";
import { STATUS_ORCAMENTO_CLASSE } from "../../constants/orcamentos";

/*
 * O painel de quem não vê todos os orçamentos: as avaliações pendentes e as
 * ordens de serviço do próprio usuário, sem valores e sem a lista de
 * atenção.
 */
export default function PainelTecnico({ dados }) {
  if (!dados.orcamentos && !dados.ordens_servico) {
    return (
      <p className="text-sm text-gray-600">
        Não há números do Início para o seu perfil.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      {dados.orcamentos && (
        <section>
          <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
            Orçamentos
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            <CartaoIndicador
              rotulo="Avaliações pendentes"
              classeSelo={STATUS_ORCAMENTO_CLASSE.AVALIACAO_TECNICA}
              valor={dados.orcamentos.avaliacoes_pendentes}
              destino="/orcamentos"
              dica="Abrir a lista de orçamentos"
            />
          </div>

          <p className="mt-2 text-xs text-gray-500">
            Os orçamentos em avaliação técnica em que você é o avaliador.
          </p>
        </section>
      )}

      {dados.ordens_servico && (
        <SecaoOrdensServicoInicio ordensServico={dados.ordens_servico} />
      )}
    </div>
  );
}
