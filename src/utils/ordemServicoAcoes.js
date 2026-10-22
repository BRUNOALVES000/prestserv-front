import { obterMensagemErro } from "./mensagensErro";
import { ROTULOS_CAMPOS_ORDEM_SERVICO } from "../constants/ordensServico";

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
