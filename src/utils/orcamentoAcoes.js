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
  mensagemPadrao =
    "Não foi possível concluir a operação."
) {
  const dados =
    error?.response?.data;


  if (
    typeof dados ===
    "string"
  ) {
    return dados;
  }


  if (
    typeof dados?.detail ===
    "string"
  ) {
    return dados.detail;
  }


  if (
    typeof error?.message ===
    "string" &&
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