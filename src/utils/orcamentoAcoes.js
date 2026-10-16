import {
  buscarPdfOrcamento,
  baixarPdfOrcamento,
  registrarEnvioOrcamento,
  aprovarOrcamento,
  reprovarOrcamento,
} from "../api/orcamentos";


export async function visualizarPdfOrcamento(
  id
) {
  /*
   * Abrimos a aba imediatamente durante
   * o clique do usuário.
   *
   * Se deixarmos window.open() somente
   * depois do await, alguns navegadores
   * podem interpretar como popup e bloquear.
   */
  const novaAba =
    window.open(
      "about:blank",
      "_blank"
    );


  if (!novaAba) {
    throw new Error(
      "Não foi possível abrir uma nova aba para visualizar o PDF."
    );
  }


  /*
   * Evita que a nova aba mantenha acesso
   * ao window.opener.
   */
  novaAba.opener = null;


  try {
    const pdf =
      await buscarPdfOrcamento(
        id
      );


    const url =
      URL.createObjectURL(
        pdf
      );


    novaAba.location.href =
      url;


    /*
     * Damos tempo suficiente para o
     * visualizador carregar o Blob.
     */
    window.setTimeout(
      () => {
        URL.revokeObjectURL(
          url
        );
      },
      60000
    );
  } catch (error) {
    novaAba.close();

    throw error;
  }
}


export async function baixarPdfDoOrcamento(
  id
) {
  const pdf =
    await baixarPdfOrcamento(
      id
    );


  const url =
    URL.createObjectURL(
      pdf
    );


  const link =
    document.createElement(
      "a"
    );


  link.href =
    url;

  link.download =
    `orcamento_${id}.pdf`;


  document.body.appendChild(
    link
  );


  link.click();


  link.remove();


  window.setTimeout(
    () => {
      URL.revokeObjectURL(
        url
      );
    },
    1000
  );
}


export async function processarEnvioOrcamento(
  id,
  formaEnvio
) {
  const formasPermitidas = [
    "EMAIL",
    "MANUAL",
  ];


  if (
    !formasPermitidas.includes(
      formaEnvio
    )
  ) {
    throw new Error(
      "Forma de envio inválida."
    );
  }


  return registrarEnvioOrcamento(
    id,
    {
      forma_envio:
        formaEnvio,
    }
  );
}


export function obterMensagemErroOrcamento(
  error,
  mensagemPadrao = "Não foi possível concluir a operação.",
) {
  const rotulosCampos = {
    forma_envio: "Forma de envio",
    motivo_reprovacao: "Motivo da reprovação",
    descricao_motivo_reprovacao: "Descrição do motivo",
    avaliador_novo: "Novo avaliador",
    nova_data_avaliacao: "Nova data da avaliação",
    motivo: "Motivo",
  };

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
    if (typeof dados.detail === "string") {
      return dados.detail;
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


export async function processarDecisaoOrcamento(
  id,
  tipo,
  dados = {}
) {
  if (
    tipo ===
    "APROVAR"
  ) {
    return aprovarOrcamento(
      id
    );
  }


  if (
    tipo ===
    "REPROVAR"
  ) {
    return reprovarOrcamento(
      id,
      dados
    );
  }


  throw new Error(
    "Tipo de decisão inválido."
  );
}