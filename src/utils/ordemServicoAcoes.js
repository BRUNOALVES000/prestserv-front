import { ehNaoEncontrado, obterMensagemErro } from "./mensagensErro";
import { temPermissao } from "./permissoes";
import {
  MENSAGEM_ORDEM_SERVICO_FORA_DO_ACESSO,
  ROTULOS_CAMPOS_ORDEM_SERVICO,
  STATUS_EM_ABERTO,
} from "../constants/ordensServico";
import { PERMISSAO } from "../constants/permissoes";

/*
 * Mensagem de erro das telas de ordem de serviço: a função comum com os
 * nomes dos campos da OS. Os rótulos extras valem só para a chamada,
 * porque a descrição é o motivo num modal e a descrição em outro. O 404,
 * que a API devolve em inglês, vira o aviso de OS fora do alcance.
 */
export function obterMensagemErroOrdemServico(
  error,
  mensagemPadrao,
  rotulosExtras = {},
) {
  if (ehNaoEncontrado(error)) {
    return MENSAGEM_ORDEM_SERVICO_FORA_DO_ACESSO;
  }

  return obterMensagemErro(error, mensagemPadrao, {
    ...ROTULOS_CAMPOS_ORDEM_SERVICO,
    ...rotulosExtras,
  });
}

/*
 * Ações que o usuário logado vê numa ordem de serviço, pelas permissões
 * dele e pelo status. A tela só esconde o que ele não pode usar; quem
 * bloqueia de fato é a API.
 * - Definir, redefinir e cancelar: as permissões de definir e de cancelar.
 * - Execução (iniciar, pausar, continuar, Conclusão e concluir): ser o
 *   técnico responsável, pelo colaborador do usuário, e ter a permissão de
 *   executar.
 * - Pausa de exceção: a permissão de definir, para quem não é o técnico
 *   responsável. O técnico responsável pausa como técnico, mesmo que também
 *   possa definir.
 */
export function obterAcoesDisponiveis(ordemServico, usuario) {
  const status = ordemServico?.status;

  const ehTecnicoResponsavel =
    usuario?.colaborador_id != null &&
    ordemServico?.tecnico_responsavel != null &&
    Number(usuario.colaborador_id) === Number(ordemServico.tecnico_responsavel);

  const podeDefinir = temPermissao(usuario, PERMISSAO.DEFINIR_ORDEM_SERVICO);
  const podeCancelar = temPermissao(usuario, PERMISSAO.CANCELAR_ORDEM_SERVICO);
  const podeExecutar =
    ehTecnicoResponsavel &&
    temPermissao(usuario, PERMISSAO.EXECUTAR_ORDEM_SERVICO);

  const emExecucaoOuPausada = status === "EM_EXECUCAO" || status === "PAUSADA";

  return {
    definir: podeDefinir && status === "DEFINICAO",
    redefinir:
      podeDefinir &&
      (status === "AGUARDANDO_EXECUCAO" || status === "PAUSADA"),
    cancelar: podeCancelar && STATUS_EM_ABERTO.includes(status),
    iniciar: podeExecutar && status === "AGUARDANDO_EXECUCAO",
    pausar: podeExecutar && status === "EM_EXECUCAO",
    pausarExcecao:
      podeDefinir && !ehTecnicoResponsavel && status === "EM_EXECUCAO",
    continuar: podeExecutar && status === "PAUSADA",
    editarConclusao: podeExecutar && emExecucaoOuPausada,
    concluir: podeExecutar && status === "EM_EXECUCAO",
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
