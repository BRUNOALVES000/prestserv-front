const MENSAGEM_PADRAO = "Não foi possível concluir a operação.";

/*
 * Diz se o corpo da resposta é um objeto JSON comum, e não uma lista,
 * um texto ou um Blob.
 */
function ehObjetoComum(valor) {
  return (
    valor !== null &&
    typeof valor === "object" &&
    Object.getPrototypeOf(valor) === Object.prototype
  );
}

/*
 * Monta a mensagem exibida ao usuário a partir do erro de uma chamada à
 * API. Os rótulos trocam o nome do campo pelo nome usado na tela, como em
 * "Motivo: Este campo é obrigatório.".
 */
export function obterMensagemErro(
  error,
  mensagemPadrao = MENSAGEM_PADRAO,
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

  if (ehObjetoComum(dados)) {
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
 * Lista os erros de um corpo de validação, um item por mensagem, com o
 * rótulo do campo como título. Os erros de um item de uma lista, como um
 * endereço, levam também a posição dele, como em "Endereço 2 - CEP".
 */
function listarErrosCampos(dados, rotulosCampos, prefixo = "") {
  return Object.entries(dados).flatMap(([campo, valor]) => {
    const rotulo = rotulosCampos[campo] || campo;
    const titulo = prefixo ? `${prefixo} - ${rotulo}` : rotulo;

    if (Array.isArray(valor)) {
      return valor.flatMap((item, indice) =>
        typeof item === "object" && item !== null
          ? listarErrosCampos(item, rotulosCampos, `${titulo} ${indice + 1}`)
          : [{ titulo, msg: item }],
      );
    }

    if (typeof valor === "object" && valor !== null) {
      return listarErrosCampos(valor, rotulosCampos, titulo);
    }

    return [{ titulo, msg: String(valor) }];
  });
}

/*
 * Monta a lista de erros da caixa dos formulários de cliente e de
 * colaborador. O título de cada item fica vazio quando a mensagem não é
 * de um campo. Um erro 500 nunca mostra o corpo da resposta, e uma lista
 * simples de textos vira um item por texto. Nos demais casos, como a
 * falta de conexão ou uma página HTML, vale a mensagem de obterMensagemErro.
 */
export function listarErrosFormulario(error, rotulosCampos = {}) {
  const resposta = error?.response;
  const dados = resposta?.data;

  if (resposta?.status >= 500) {
    return [{ titulo: null, msg: MENSAGEM_PADRAO }];
  }

  if (ehObjetoComum(dados)) {
    const erros = listarErrosCampos(dados, rotulosCampos);

    if (erros.length > 0) {
      return erros;
    }
  }

  if (Array.isArray(dados)) {
    const erros = dados
      .filter((item) => typeof item === "string" && item.trim() !== "")
      .map((msg) => ({ titulo: null, msg }));

    if (erros.length > 0) {
      return erros;
    }
  }

  return [{ titulo: null, msg: obterMensagemErro(error) }];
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

/*
 * Mensagem das falhas que não trazem erro de validação: sem resposta da
 * API (falta de conexão ou tempo esgotado), erro 500 ou corpo que não é
 * JSON (HTML, vazio, {} ou []). Nos demais casos devolve null, e a tela
 * trata o erro como antes, inclusive os erros lançados pelo próprio código.
 */
export function obterMensagemFalhaGeral(error) {
  const resposta = error?.response;

  if (!resposta) {
    return error?.isAxiosError && error?.request
      ? "Não foi possível conectar ao servidor."
      : null;
  }

  if (resposta.status >= 500) {
    return MENSAGEM_PADRAO;
  }

  const dados = resposta.data;

  const temConteudo = ehObjetoComum(dados)
    ? Object.keys(dados).length > 0
    : Array.isArray(dados) && dados.length > 0;

  return temConteudo ? null : MENSAGEM_PADRAO;
}
