import { STATUS_ORCAMENTO_LABEL } from "./orcamentos";

/*
 * As abas da tela Relatórios. O valor é o trecho do caminho da rota da API,
 * os campos são os filtros próprios da aba e o arquivo é o trecho do nome
 * do PDF.
 */
export const ABAS_RELATORIO = [
  {
    valor: "orcamentos",
    rotulo: "Orçamentos",
    titulo: "Orçamentos",
    descricao:
      "Propostas concluídas no período, pela data da proposta. A situação é a de hoje.",
    campos: ["status"],
    rotuloStatus: "Situação",
    arquivo: "orcamentos",
  },
];

export const MODO_RELATORIO_LABEL = {
  SINTETICO: "Sintético",
  ANALITICO: "Analítico",
};

/*
 * A situação do relatório de orçamentos: o status, com o vencido à parte.
 */
export const SITUACAO_RELATORIO_ORCAMENTO_LABEL = {
  A_ENVIAR: STATUS_ORCAMENTO_LABEL.A_ENVIAR,
  AGUARDANDO_APROVACAO: STATUS_ORCAMENTO_LABEL.AGUARDANDO_APROVACAO,
  VENCIDO: "Vencido",
  APROVADO: STATUS_ORCAMENTO_LABEL.APROVADO,
  REPROVADO: STATUS_ORCAMENTO_LABEL.REPROVADO,
};

export const ROTULOS_CAMPOS_RELATORIO = {
  modo: "Modo",
  data_inicio: "Data inicial",
  data_fim: "Data final",
  tecnico: "Técnico",
  servico: "Serviço",
};
