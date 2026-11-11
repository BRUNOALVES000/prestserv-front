import React from "react";

import CartaoIndicador from "../comum/CartaoIndicador";
import GraficoDecisoesPorMes from "./GraficoDecisoesPorMes";
import ListaAtencao from "./ListaAtencao";
import SecaoOrdensServicoInicio from "./SecaoOrdensServicoInicio";
import {
  SELO_VENCIDO_CLASSE,
  STATUS_ORCAMENTO_CLASSE,
  STATUS_ORCAMENTO_LABEL,
} from "../../constants/orcamentos";
import {
  formatarMesAno,
  formatarPercentual,
  formatarValor,
} from "../../utils/formatacao";

const DICA_LISTA = "Abrir a lista de orçamentos";

const CLASSE_GRADE = "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3";

/*
 * Os orçamentos em andamento por etapa, os vencidos e as decisões do mês.
 * O valor aprovado só aparece quando a resposta traz a chave dele.
 */
function SecaoOrcamentos({ orcamentos, mes }) {
  const decisoes = orcamentos.decisoes_mes || {};

  return (
    <section>
      <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
        Orçamentos
      </h2>

      <div className={CLASSE_GRADE}>
        {(orcamentos.por_etapa || []).map((item) => (
          <CartaoIndicador
            key={item.status}
            rotulo={STATUS_ORCAMENTO_LABEL[item.status] || item.status}
            classeSelo={STATUS_ORCAMENTO_CLASSE[item.status]}
            valor={item.quantidade}
            destino="/orcamentos"
            dica={DICA_LISTA}
          />
        ))}

        <CartaoIndicador
          rotulo="Vencidos"
          classeSelo={SELO_VENCIDO_CLASSE}
          valor={orcamentos.vencidos}
          destino="/orcamentos"
          dica={DICA_LISTA}
        />
      </div>

      <p className="mt-2 text-xs text-gray-500">
        A enviar e Aguardando aprovação contam só os orçamentos dentro da validade. Os vencidos aparecem à parte.
      </p>

      <h3 className="mt-6 mb-2 text-sm font-semibold text-gray-700">
        {mes ? `Decididos em ${formatarMesAno(mes.data_inicio)}` : "Decididos no mês"}
      </h3>

      <div className={CLASSE_GRADE}>
        <CartaoIndicador
          rotulo="Aprovados"
          classeSelo={STATUS_ORCAMENTO_CLASSE.APROVADO}
          valor={decisoes.aprovados}
        />

        {"valor_aprovado" in decisoes && (
          <CartaoIndicador
            rotulo="Valor aprovado (R$)"
            valor={formatarValor(decisoes.valor_aprovado)}
          />
        )}

        <CartaoIndicador
          rotulo="Reprovados"
          classeSelo={STATUS_ORCAMENTO_CLASSE.REPROVADO}
          valor={decisoes.reprovados}
        />

        <CartaoIndicador
          rotulo="Taxa de aprovação"
          valor={formatarPercentual(decisoes.taxa_aprovacao)}
        />
      </div>

      <p className="mt-2 text-xs text-gray-500">
        Contam pela data da decisão. O relatório de orçamentos conta pela data da proposta, e os números podem ser diferentes.
      </p>

      {Array.isArray(orcamentos.decisoes_por_mes) && (
        <>
          <h3 className="mt-6 mb-2 text-sm font-semibold text-gray-700">
            Aprovados e reprovados nos últimos 6 meses
          </h3>

          <GraficoDecisoesPorMes meses={orcamentos.decisoes_por_mes} />
        </>
      )}
    </section>
  );
}

/*
 * O painel de quem vê todos os orçamentos. Cada bloco só aparece quando a
 * resposta traz a chave dele.
 */
export default function PainelGeral({ dados }) {
  const temAtencao = Array.isArray(dados.atencao);

  if (!dados.orcamentos && !dados.ordens_servico && !temAtencao) {
    return (
      <p className="text-sm text-gray-600">
        Não há números do Início para o seu perfil.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      {dados.orcamentos && (
        <SecaoOrcamentos orcamentos={dados.orcamentos} mes={dados.mes} />
      )}

      {dados.ordens_servico && (
        <SecaoOrdensServicoInicio ordensServico={dados.ordens_servico} />
      )}

      {temAtencao && (
        <section>
          <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
            Precisa de atenção
          </h2>

          <ListaAtencao itens={dados.atencao} />
        </section>
      )}
    </div>
  );
}
