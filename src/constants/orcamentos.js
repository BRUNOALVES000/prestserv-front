import { UNIDADE_MEDIDA_SERVICO_LABEL } from "./servicos";

export const STATUS_ORCAMENTO_LABEL = {
  RASCUNHO: "Rascunho",
  DEFINICAO_TECNICA: "Definição técnica",
  AVALIACAO_TECNICA: "Avaliação técnica",
  PRECIFICACAO: "Precificação",
  A_ENVIAR: "A enviar",
  AGUARDANDO_APROVACAO: "Aguardando aprovação",
  APROVADO: "Aprovado",
  REPROVADO: "Reprovado",
};

export const STATUS_ORCAMENTO_CLASSE = {
  RASCUNHO: "bg-gray-100 text-gray-700 border-gray-200",
  DEFINICAO_TECNICA: "bg-yellow-100 text-yellow-700 border-yellow-200",
  AVALIACAO_TECNICA: "bg-amber-100 text-amber-700 border-amber-200",
  PRECIFICACAO: "bg-purple-100 text-purple-700 border-purple-200",
  A_ENVIAR: "bg-orange-100 text-orange-700 border-orange-200",
  AGUARDANDO_APROVACAO: "bg-blue-100 text-blue-700 border-blue-200",
  APROVADO: "bg-green-100 text-green-700 border-green-200",
  REPROVADO: "bg-red-100 text-red-700 border-red-200",
};

export const SELO_VENCIDO_CLASSE = "bg-gray-100 text-gray-700 border-gray-300";

export const AVISO_REATIVACAO_LABEL = {
  SERVICO_INATIVO: "Serviço inativo no catálogo: preço mantido",
  SERVICO_INCOMPATIVEL: "Serviço alterado no catálogo, tipo ou unidade: preço mantido",
};

export const FORMA_ENVIO_LABEL = {
  EMAIL: "E-mail",
  MANUAL: "Manual",
};

export const MOTIVO_REPROVACAO_LABEL = {
  PRECO: "Preço",
  PRAZO: "Prazo",
  CONCORRENTE: "Concorrente",
  DESISTENCIA: "Desistência",
  OUTRO: "Outro",
};

export const ACAO_HISTORICO_LABEL = {
  CRIACAO: "Criação",
  AVANCO: "Avanço de etapa",
  REATRIBUICAO_AVALIADOR: "Reatribuição de avaliador",
  ENVIO: "Envio",
  DECISAO: "Decisão",
  REATIVACAO: "Reativação",
  APROVACAO_APOS_REPROVACAO: "Aprovação após reprovação",
};

/*
 * Unidades do item do orçamento: as do catálogo mais o serviço completo,
 * que só existe nos itens precificados depois da avaliação técnica.
 */
export const UNIDADE_MEDIDA_ITEM_LABEL = {
  ...UNIDADE_MEDIDA_SERVICO_LABEL,
  SERVICO_COMPLETO: "Serviço completo",
};

/*
 * Aviso do 404 de um orçamento: ele não existe ou saiu do que o usuário vê,
 * como depois de uma reatribuição feita por outra pessoa.
 */
export const MENSAGEM_ORCAMENTO_FORA_DO_ACESSO =
  "Orçamento não encontrado ou fora do seu acesso.";
