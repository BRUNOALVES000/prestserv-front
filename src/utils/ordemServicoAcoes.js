import { obterMensagemErro } from "./mensagensErro";
import {
  ROTULOS_CAMPOS_ORDEM_SERVICO,
  STATUS_EM_ABERTO,
} from "../constants/ordensServico";

/*
 * Mensagem de erro das telas de ordem de serviço: a função comum com os
 * nomes dos campos da OS. Os rótulos extras valem só para a chamada,
 * porque a descrição é o motivo num modal e a descrição em outro.
 */
export function obterMensagemErroOrdemServico(
  error,
  mensagemPadrao,
  rotulosExtras = {},
) {
  return obterMensagemErro(error, mensagemPadrao, {
    ...ROTULOS_CAMPOS_ORDEM_SERVICO,
    ...rotulosExtras,
  });
}

/*
 * Ações que o usuário logado vê numa ordem de serviço. A tela só esconde
 * o que ele não pode usar; quem bloqueia de fato é a API.
 * - Técnico responsável: o colaborador do usuário é o técnico da OS.
 * - Gestor: decidido pelo cargo, de forma provisória, enquanto não há
 *   permissões por perfil. Quando houver, muda só esta função.
 * O gestor que é o técnico responsável vê as ações dos dois, menos a
 * pausa de exceção, que é de quem não é o técnico responsável.
 */
export function obterAcoesDisponiveis(ordemServico, usuario) {
  const status = ordemServico?.status;

  const ehTecnicoResponsavel =
    usuario?.colaborador_id != null &&
    ordemServico?.tecnico_responsavel != null &&
    Number(usuario.colaborador_id) === Number(ordemServico.tecnico_responsavel);

  const ehGestor = usuario?.colaborador_cargo === "GESTOR";

  const emExecucaoOuPausada = status === "EM_EXECUCAO" || status === "PAUSADA";

  return {
    definir: ehGestor && status === "DEFINICAO",
    redefinir:
      ehGestor && (status === "AGUARDANDO_EXECUCAO" || status === "PAUSADA"),
    cancelar: ehGestor && STATUS_EM_ABERTO.includes(status),
    iniciar: ehTecnicoResponsavel && status === "AGUARDANDO_EXECUCAO",
    pausar: ehTecnicoResponsavel && status === "EM_EXECUCAO",
    pausarExcecao:
      ehGestor && !ehTecnicoResponsavel && status === "EM_EXECUCAO",
    continuar: ehTecnicoResponsavel && status === "PAUSADA",
    editarConclusao: ehTecnicoResponsavel && emExecucaoOuPausada,
    concluir: ehTecnicoResponsavel && status === "EM_EXECUCAO",
  };
}

/*
 * A ação principal do status, mostrada na lista e no topo do detalhe, só
 * para quem pode fazê-la. Em execução, é a pausa: concluir depende do
 * texto da Conclusão, que fica no detalhe.
 */
export function obterAcaoPrincipal(ordemServico, usuario) {
  const acoes = obterAcoesDisponiveis(ordemServico, usuario);

  if (acoes.definir) {
    return "DEFINIR";
  }

  if (acoes.iniciar) {
    return "INICIAR";
  }

  if (acoes.pausar) {
    return "PAUSAR";
  }

  if (acoes.continuar) {
    return "CONTINUAR";
  }

  return null;
}
