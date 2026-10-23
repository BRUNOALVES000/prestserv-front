import {
  buscarPdfOrcamento,
  baixarPdfOrcamento,
  registrarEnvioOrcamento,
  aprovarOrcamento,
  reprovarOrcamento,
} from "../api/orcamentos";
import { obterMensagemErro } from "./mensagensErro";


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


const ROTULOS_CAMPOS_ORCAMENTO = {
  forma_envio: "Forma de envio",
  motivo_reprovacao: "Motivo da reprovação",
  descricao_motivo_reprovacao: "Descrição do motivo",
  avaliador_novo: "Novo avaliador",
  nova_data_avaliacao: "Nova data da avaliação",
  motivo: "Motivo",
};

/*
 * Mensagem de erro das telas de orçamento: a função comum com os nomes
 * dos campos do orçamento. Sem mensagem informada, vale a padrão dela.
 */
export function obterMensagemErroOrcamento(error, mensagemPadrao) {
  return obterMensagemErro(error, mensagemPadrao, ROTULOS_CAMPOS_ORCAMENTO);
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