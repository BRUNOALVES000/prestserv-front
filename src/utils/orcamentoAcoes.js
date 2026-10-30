import {
  buscarPdfOrcamento,
  baixarPdfOrcamento,
  registrarEnvioOrcamento,
  aprovarOrcamento,
  reprovarOrcamento,
} from "../api/orcamentos";
import { ehNaoEncontrado, obterMensagemErro } from "./mensagensErro";
import { MENSAGEM_ORCAMENTO_FORA_DO_ACESSO } from "../constants/orcamentos";
import { PERMISSAO } from "../constants/permissoes";
import { temPermissao } from "./permissoes";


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
 * dos campos do orçamento. Sem mensagem informada, vale a padrão dela. O
 * 404, que a API devolve em inglês, vira o aviso de orçamento fora do
 * alcance.
 */
export function obterMensagemErroOrcamento(error, mensagemPadrao) {
  if (ehNaoEncontrado(error)) {
    return MENSAGEM_ORCAMENTO_FORA_DO_ACESSO;
  }

  return obterMensagemErro(error, mensagemPadrao, ROTULOS_CAMPOS_ORCAMENTO);
}

/*
 * Ações que o usuário logado vê num orçamento, pelo status e pelas
 * permissões dele. A tela só esconde o que ele não pode usar; quem bloqueia
 * de fato é a API. A avaliação técnica é só do avaliador responsável.
 */
export function obterAcoesDisponiveisOrcamento(orcamento, usuario) {
  const status = orcamento?.status;

  const ehAvaliadorResponsavel =
    usuario?.colaborador_id != null &&
    orcamento?.avaliador_responsavel != null &&
    Number(usuario.colaborador_id) === Number(orcamento.avaliador_responsavel);

  return {
    editarRascunho:
      status === "RASCUNHO" &&
      temPermissao(usuario, PERMISSAO.EDITAR_ORCAMENTO),
    definirTecnica:
      status === "DEFINICAO_TECNICA" &&
      temPermissao(usuario, PERMISSAO.DEFINIR_TECNICA_ORCAMENTO),
    avaliar:
      status === "AVALIACAO_TECNICA" &&
      ehAvaliadorResponsavel &&
      temPermissao(usuario, PERMISSAO.AVALIAR_ORCAMENTO),
    reatribuirAvaliador:
      status === "AVALIACAO_TECNICA" &&
      temPermissao(usuario, PERMISSAO.REATRIBUIR_AVALIADOR_ORCAMENTO),
    precificar:
      status === "PRECIFICACAO" &&
      temPermissao(usuario, PERMISSAO.PRECIFICAR_ORCAMENTO),
    enviar:
      status === "A_ENVIAR" &&
      temPermissao(usuario, PERMISSAO.ENVIAR_ORCAMENTO),
    decidir:
      status === "AGUARDANDO_APROVACAO" &&
      temPermissao(usuario, PERMISSAO.DECIDIR_ORCAMENTO),
    reativar:
      ["A_ENVIAR", "AGUARDANDO_APROVACAO"].includes(status) &&
      orcamento?.esta_vencido === true &&
      temPermissao(usuario, PERMISSAO.REATIVAR_ORCAMENTO),
    aprovarReprovado:
      status === "REPROVADO" &&
      temPermissao(usuario, PERMISSAO.DECIDIR_ORCAMENTO),
  };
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