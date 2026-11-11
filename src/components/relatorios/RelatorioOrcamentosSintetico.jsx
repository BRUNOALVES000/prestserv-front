import React from "react";

import CartaoIndicador from "../comum/CartaoIndicador";
import GraficoBarras from "../comum/GraficoBarras";
import TabelaContagem from "./TabelaContagem";
import { CORES_GRAFICO } from "../../constants/graficos";
import {
  MOTIVO_REPROVACAO_LABEL,
  SELO_VENCIDO_CLASSE,
  STATUS_ORCAMENTO_CLASSE,
} from "../../constants/orcamentos";
import { SITUACAO_RELATORIO_ORCAMENTO_LABEL } from "../../constants/relatorios";
import { formatarPercentual, formatarValor } from "../../utils/formatacao";

const SERIES_GRAFICO = [
  { chave: "quantidade", nome: "Propostas", cor: CORES_GRAFICO.azul },
];

/*
 * O selo da situação: o do status ou, no vencido, o de vencido.
 */
function classeSituacao(situacao) {
  return situacao === "VENCIDO"
    ? SELO_VENCIDO_CLASSE
    : STATUS_ORCAMENTO_CLASSE[situacao];
}

/*
 * Os totais do período, as propostas por situação e os motivos de
 * reprovação. O valor aprovado só aparece quando a resposta traz a chave.
 */
export default function RelatorioOrcamentosSintetico({ dados }) {
  if (!dados.quantidade) {
    return <div className="text-sm text-gray-600">Nenhum registro no período.</div>;
  }

  const porSituacao = (dados.por_status || []).map((item) => ({
    chave: item.status,
    rotulo: SITUACAO_RELATORIO_ORCAMENTO_LABEL[item.status] || item.status,
    classeSelo: classeSituacao(item.status),
    quantidade: item.quantidade,
  }));

  const motivos = (dados.motivos_reprovacao || []).map((item) => ({
    chave: item.motivo,
    rotulo: MOTIVO_REPROVACAO_LABEL[item.motivo] || item.motivo,
    quantidade: item.quantidade,
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        <CartaoIndicador rotulo="Propostas no período" valor={dados.quantidade} />

        {"valor_aprovado" in dados && (
          <CartaoIndicador
            rotulo="Valor aprovado (R$)"
            valor={formatarValor(dados.valor_aprovado)}
          />
        )}

        <CartaoIndicador
          rotulo="Taxa de aprovação"
          valor={formatarPercentual(dados.taxa_aprovacao)}
        />
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-gray-700">
          Propostas por situação
        </h3>

        <GraficoBarras
          dados={porSituacao}
          chaveCategoria="rotulo"
          series={SERIES_GRAFICO}
          horizontal
          altura={240}
        />
      </div>

      <div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TabelaContagem
            titulo="Por situação"
            rotuloColuna="Situação"
            linhas={porSituacao}
            total={dados.quantidade}
          />

          <TabelaContagem
            titulo="Motivos de reprovação"
            rotuloColuna="Motivo"
            linhas={motivos}
          />
        </div>

        <p className="mt-2 text-xs text-gray-500">
          A taxa de aprovação conta só as propostas do período já decididas.
        </p>
      </div>
    </div>
  );
}
