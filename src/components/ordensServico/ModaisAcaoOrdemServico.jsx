import React from "react";

import ModalConfirmacao from "../comum/ModalConfirmacao";
import ModalDefinicaoOrdemServico from "./ModalDefinicaoOrdemServico";
import ModalPausaOrdemServico from "./ModalPausaOrdemServico";
import ModalCancelamentoOrdemServico from "./ModalCancelamentoOrdemServico";
import {
  cancelarOrdemServico,
  continuarOrdemServico,
  definirOrdemServico,
  iniciarOrdemServico,
  pausarOrdemServico,
  redefinirOrdemServico,
} from "../../api/ordensServico";
import {
  CONFIRMACAO_ACAO_ORDEM_SERVICO,
  ROTULOS_CAMPOS_ORDEM_SERVICO,
} from "../../constants/ordensServico";

/*
 * Modais das ações da ordem de serviço, usados pela lista e pelo
 * detalhe. A tela diz qual ação abriu (acao) e passa o executarAcao
 * dela, que faz a chamada e recarrega o que for preciso.
 */
export default function ModaisAcaoOrdemServico({
  acao,
  ordemServico,
  onFechar,
  executarAcao,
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
