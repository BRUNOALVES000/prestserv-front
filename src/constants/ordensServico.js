export const STATUS_ORDEM_SERVICO_LABEL = {
  DEFINICAO: "Definição",
  AGUARDANDO_EXECUCAO: "Aguardando execução",
  EM_EXECUCAO: "Em execução",
  PAUSADA: "Pausada",
  CONCLUIDA: "Concluída",
  CANCELADA: "Cancelada",
};

export const STATUS_ORDEM_SERVICO_CLASSE = {
  DEFINICAO: "bg-yellow-100 text-yellow-700 border-yellow-200",
  AGUARDANDO_EXECUCAO: "bg-blue-100 text-blue-700 border-blue-200",
  EM_EXECUCAO: "bg-orange-100 text-orange-700 border-orange-200",
  PAUSADA: "bg-gray-100 text-gray-700 border-gray-200",
  CONCLUIDA: "bg-green-100 text-green-700 border-green-200",
  CANCELADA: "bg-red-100 text-red-700 border-red-200",
};

export const STATUS_EM_ABERTO = [
  "DEFINICAO",
  "AGUARDANDO_EXECUCAO",
  "EM_EXECUCAO",
  "PAUSADA",
];

export const STATUS_ENCERRADOS = ["CONCLUIDA", "CANCELADA"];

export const PRIORIDADE_ORDEM_SERVICO_LABEL = {
  NORMAL: "Normal",
  URGENTE: "Urgente",
};

export const SELO_URGENTE_CLASSE = "bg-red-100 text-red-700 border-red-200";

export const SELO_PAUSA_EXCECAO_CLASSE =
  "bg-amber-100 text-amber-700 border-amber-200";

export const MOTIVO_PAUSA_LABEL = {
  FIM_EXPEDIENTE: "Fim do expediente",
  FALTA_MATERIAL: "Falta de material",
  AGUARDANDO_CLIENTE: "Aguardando o cliente",
  CONDICOES_CLIMATICAS: "Condições climáticas",
  ATENDIMENTO_URGENTE: "Atendimento urgente",
  INDISPONIBILIDADE_TECNICO: "Indisponibilidade do técnico",
  OUTRO: "Outro",
};

export const ACAO_HISTORICO_ORDEM_SERVICO_LABEL = {
  CRIACAO: "Criação",
  DEFINICAO: "Definição",
  REDEFINICAO: "Redefinição",
  INICIO: "Início",
  PAUSA: "Pausa",
  RETOMADA: "Retomada",
  CONCLUSAO: "Conclusão",
  CANCELAMENTO: "Cancelamento",
};

export const ROTULOS_CAMPOS_ORDEM_SERVICO = {
  tecnico_responsavel: "Técnico responsável",
  data_prevista: "Data prevista",
  prioridade: "Prioridade",
  observacoes_definicao: "Observações",
  motivo_pausa: "Motivo da pausa",
  descricao: "Descrição",
  descricao_solucao: "Descrição da solução",
  observacoes: "Observações",
};
