/*
 * Monta a mensagem exibida ao usuário a partir do erro de uma chamada à
 * API. Os rótulos trocam o nome do campo pelo nome usado na tela, como em
 * "Motivo: Este campo é obrigatório.".
 */
export function obterMensagemErro(
  error,
  mensagemPadrao = "Não foi possível concluir a operação.",
  rotulosCampos = {},
) {
  /*
   * Aceita um texto ou uma lista e devolve só os textos, ignorando
   * listas e objetos aninhados.
   */
  function listarTextos(valor) {
    const valores = Array.isArray(valor) ? valor : [valor];

    return valores.filter(
      (item) => typeof item === "string" && item.trim() !== "",
    );
  }

  const resposta = error?.response;
  const dados = resposta?.data;

  const objetoComum =
    dados !== null &&
    typeof dados === "object" &&
    Object.getPrototypeOf(dados) === Object.prototype;

  if (objetoComum) {
    /*
     * O detail vem em texto ou, nos erros da validação, como o do login,
     * numa lista.
     */
    const mensagensDetalhe = listarTextos(dados.detail);

    if (mensagensDetalhe.length > 0) {
      return mensagensDetalhe.join(" ");
    }

    const mensagensGerais = listarTextos(dados.non_field_errors);

    if (mensagensGerais.length > 0) {
      return mensagensGerais.join(" ");
    }

    const mensagensCampos = Object.entries(dados)
      .filter(([campo]) => campo !== "detail" && campo !== "non_field_errors")
      .flatMap(([campo, valor]) =>
        listarTextos(valor).map((mensagem) =>
          rotulosCampos[campo]
            ? `${rotulosCampos[campo]}: ${mensagem}`
            : mensagem,
        ),
      );

    if (mensagensCampos.length > 0) {
      return mensagensCampos.join(" ");
    }

    return mensagemPadrao;
  }

  /*
   * Um erro sem campo levantado depois da validação chega como uma
   * lista simples de textos.
   */
  if (Array.isArray(dados)) {
    const mensagens = listarTextos(dados);

    return mensagens.length > 0 ? mensagens.join(" ") : mensagemPadrao;
  }

  /*
   * Outros corpos, como o Blob de um erro no PDF ou a página de um
   * erro 500, não trazem uma mensagem que possa ser exibida.
   */
  if (resposta) {
    return mensagemPadrao;
  }

  if (error?.isAxiosError && error?.request) {
    return "Não foi possível conectar ao servidor.";
  }

  /*
   * Os erros lançados pelo próprio código trazem textos em português.
   * Erros de programação e os textos do Axios nunca são exibidos.
   */
  const erroDeProgramacao =
    error instanceof TypeError ||
    error instanceof ReferenceError ||
    error instanceof SyntaxError;

  if (
    !error?.isAxiosError &&
    !erroDeProgramacao &&
    typeof error?.message === "string" &&
    error.message
  ) {
    return error.message;
  }

  return mensagemPadrao;
}

/*
 * Diz se a API respondeu 404. A resposta é a mesma quando o registro não
 * existe e quando ele está fora do que o usuário vê, como o orçamento do
 * avaliador substituído numa reatribuição.
 */
export function ehNaoEncontrado(error) {
  return error?.response?.status === 404;
}

/*
 * Diz se a chamada passou do tempo limite sem resposta. Diferente da falta
 * de conexão, o servidor pode ter recebido o pedido e gravado a mudança.
 */
export function ehTempoEsgotado(error) {
  return error?.code === "ECONNABORTED";
}
