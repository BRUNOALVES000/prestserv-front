/*
 * Códigos das permissões que vêm na lista do usuário, no login e no meu
 * perfil. Cada tela mostra uma ação só a quem tem a permissão dela.
 */
export const PERMISSAO = {
  VER_CLIENTES: "clientes.view_cliente",
  CADASTRAR_CLIENTE: "clientes.add_cliente",
  EDITAR_CLIENTE: "clientes.change_cliente",

  VER_COLABORADORES: "colaboradores.view_colaborador",
  CADASTRAR_COLABORADOR: "colaboradores.add_colaborador",
  EDITAR_COLABORADOR: "colaboradores.change_colaborador",

  VER_SERVICOS: "servicos.view_servico",
  CADASTRAR_SERVICO: "servicos.add_servico",
  EDITAR_SERVICO: "servicos.change_servico",
  VER_PRECOS_SERVICO: "servicos.ver_precos_servico",

  VER_ORCAMENTOS: "orcamentos.view_orcamento",
  CRIAR_ORCAMENTO: "orcamentos.add_orcamento",
  EDITAR_ORCAMENTO: "orcamentos.change_orcamento",
  DEFINIR_TECNICA_ORCAMENTO: "orcamentos.definir_tecnica_orcamento",
  AVALIAR_ORCAMENTO: "orcamentos.avaliar_orcamento",
  REATRIBUIR_AVALIADOR_ORCAMENTO: "orcamentos.reatribuir_avaliador_orcamento",
  PRECIFICAR_ORCAMENTO: "orcamentos.precificar_orcamento",
  ENVIAR_ORCAMENTO: "orcamentos.enviar_orcamento",
  DECIDIR_ORCAMENTO: "orcamentos.decidir_orcamento",
  REATIVAR_ORCAMENTO: "orcamentos.reativar_orcamento",
  VER_TODOS_ORCAMENTOS: "orcamentos.ver_todos_orcamentos",
  VER_VALORES_ORCAMENTO: "orcamentos.ver_valores_orcamento",

  VER_ORDENS_SERVICO: "ordens_servico.view_ordemservico",
  DEFINIR_ORDEM_SERVICO: "ordens_servico.definir_ordem_servico",
  CANCELAR_ORDEM_SERVICO: "ordens_servico.cancelar_ordem_servico",
  EXECUTAR_ORDEM_SERVICO: "ordens_servico.executar_ordem_servico",

  VER_RELATORIOS: "relatorios.ver_relatorios",
};
