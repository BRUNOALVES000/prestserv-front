import React from "react";

import ModalConfirmacao from "../comum/ModalConfirmacao";
import ModalDefinicaoOrdemServico from "./ModalDefinicaoOrdemServico";
import ModalPausaOrdemServico from "./ModalPausaOrdemServico";
import ModalCancelamentoOrdemServico from "./ModalCancelamentoOrdemServico";
import {
  cancelarOrdemServico,
  concluirOrdemServico,
  continuarOrdemServico,
  definirOrdemServico,
  iniciarOrdemServico,
  pausarOrdemServico,
  redefinirOrdemServico,
  salvarConclusaoOrdemServico,
} from "../../api/ordensServico";
import {
  CONFIRMACAO_ACAO_ORDEM_SERVICO,
  ROTULOS_CAMPOS_ORDEM_SERVICO,
} from "../../constants/ordensServico";
import { obterMensagemErroOrdemServico } from "../../utils/ordemServicoAcoes";

/*
 * O concluir usa o texto já salvo na Conclusão. Por isso, o texto do
 * formulário é salvo antes, e a conclusão vem em seguida. Se só a
 * conclusão falhar, a mensagem avisa que o texto ficou salvo.
 */
async function salvarEConcluir(id, dadosConclusao, onConclusaoSalva) {
  await salvarConclusaoOrdemServico(id, dadosConclusao);

  onConclusaoSalva?.();

  try {
    return await concluirOrdemServico(id);
  } catch (error) {
    console.error("A Conclusão foi salva, mas a OS não foi concluída:", error);

    const motivo = obterMensagemErroOrdemServico(error, "");

    throw new Error(
      `A Conclusão foi salva, mas a ordem de serviço não foi concluída. ${motivo}`.trim(),
    );
  }
}

/*
 * Modais das ações da ordem de serviço, usados pela lista e pelo
 * detalhe. A tela diz qual ação abriu (acao) e passa o executarAcao
 * dela, que faz a chamada e recarrega o que for preciso. No concluir,
 * dadosAcao traz o texto da Conclusão.
 */
export default function ModaisAcaoOrdemServico({
  acao,
  ordemServico,
  dadosAcao,
  onFechar,
  executarAcao,
  onConclusaoSalva,
}) {
  if (!acao || !ordemServico) {
    return null;
  }

  const id = ordemServico.id;

  if (acao === "DEFINIR" || acao === "REDEFINIR") {
    return (
      <ModalDefinicaoOrdemServico
        estaAberto
        modo={acao}
        ordemServico={ordemServico}
        onFechar={onFechar}
        onConfirmar={(dados) =>
          executarAcao(() =>
            acao === "REDEFINIR"
              ? redefinirOrdemServico(id, dados)
              : definirOrdemServico(id, dados),
          )
        }
      />
    );
  }

  if (acao === "INICIAR" || acao === "CONTINUAR") {
    return (
      <ModalConfirmacao
        estaAberto
        {...CONFIRMACAO_ACAO_ORDEM_SERVICO[acao]}
        subtitulo={`Ordem de serviço Nº ${id}`}
        textoFechar="Voltar"
        rotulosCampos={ROTULOS_CAMPOS_ORDEM_SERVICO}
        onFechar={onFechar}
        onConfirmar={() =>
          executarAcao(() =>
            acao === "INICIAR"
              ? iniciarOrdemServico(id)
              : continuarOrdemServico(id),
          )
        }
      />
    );
  }

  if (acao === "CONCLUIR") {
    return (
      <ModalConfirmacao
        estaAberto
        {...CONFIRMACAO_ACAO_ORDEM_SERVICO.CONCLUIR}
        subtitulo={`Ordem de serviço Nº ${id}`}
        textoFechar="Voltar"
        rotulosCampos={ROTULOS_CAMPOS_ORDEM_SERVICO}
        onFechar={onFechar}
        onConfirmar={() =>
          executarAcao(() => salvarEConcluir(id, dadosAcao, onConclusaoSalva))
        }
      />
    );
  }

  if (acao === "PAUSAR" || acao === "PAUSAR_EXCECAO") {
    return (
      <ModalPausaOrdemServico
        estaAberto
        tipo={acao === "PAUSAR_EXCECAO" ? "EXCECAO" : "TECNICO"}
        ordemServico={ordemServico}
        onFechar={onFechar}
        onConfirmar={(dados) =>
          executarAcao(() => pausarOrdemServico(id, dados))
        }
      />
    );
  }

  if (acao === "CANCELAR") {
    return (
      <ModalCancelamentoOrdemServico
        estaAberto
        ordemServico={ordemServico}
        onFechar={onFechar}
        onConfirmar={(dados) =>
          executarAcao(() => cancelarOrdemServico(id, dados))
        }
      />
    );
  }

  return null;
}
