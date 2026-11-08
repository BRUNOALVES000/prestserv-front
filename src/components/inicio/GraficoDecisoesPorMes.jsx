import React from "react";

import GraficoBarras from "../comum/GraficoBarras";
import { CORES_GRAFICO } from "../../constants/graficos";
import { formatarMesCurto } from "../../utils/formatacao";

const SERIES = [
  { chave: "aprovados", nome: "Aprovados", cor: CORES_GRAFICO.verde },
  { chave: "reprovados", nome: "Reprovados", cor: CORES_GRAFICO.vermelho },
];

/*
 * Os aprovados e os reprovados de cada mês, na ordem da resposta, do mais
 * antigo ao atual.
 */
export default function GraficoDecisoesPorMes({ meses }) {
  const dados = meses.map((item) => ({
    mes: formatarMesCurto(item.mes),
    aprovados: item.aprovados,
    reprovados: item.reprovados,
  }));

  return <GraficoBarras dados={dados} chaveCategoria="mes" series={SERIES} />;
}
