import { obterMensagemErro } from "./mensagensErro";
import { buscarPdfRelatorio } from "../api/relatorios";
import {
  ABAS_RELATORIO,
  ROTULOS_CAMPOS_RELATORIO,
} from "../constants/relatorios";

/*
 * Os parâmetros que valem em todas as abas e a ordem de todos na consulta.
 */
const PARAMETROS_COMUNS = ["modo", "data_inicio", "data_fim"];

const ORDEM_PARAMETROS = [
  "modo",
  "data_inicio",
  "data_fim",
  "status",
  "tecnico",
  "servico",
];

/*
 * A aba do endereço da página. Outro valor, ou nenhum, vale a primeira.
 */
export function lerAbaRelatorio(searchParams) {
  const valor = searchParams.get("aba");

  return ABAS_RELATORIO.some((aba) => aba.valor === valor)
    ? valor
    : ABAS_RELATORIO[0].valor;
}

/*
 * O texto da consulta da aba, só com os parâmetros que ela aceita, sempre
 * na mesma ordem e sem os vazios. Serve também de chave da busca.
 */
export function montarConsultaRelatorio(searchParams, aba) {
  const abaAtual = ABAS_RELATORIO.find((item) => item.valor === aba);
  const aceitos = [...PARAMETROS_COMUNS, ...(abaAtual?.campos || [])];
  const consulta = new URLSearchParams();

  ORDEM_PARAMETROS.forEach((nome) => {
    const valor = searchParams.get(nome);

    if (aceitos.includes(nome) && valor) {
      consulta.set(nome, valor);
    }
  });

  return consulta.toString();
}

/*
 * As mensagens do 400 por campo, com as da lista de cada campo juntas.
 * Fora do 400, nenhuma.
 */
export function obterErrosCamposRelatorio(error) {
  const dados = error?.response?.data;

  if (
    error?.response?.status !== 400 ||
    dados === null ||
    typeof dados !== "object" ||
    Array.isArray(dados)
  ) {
    return {};
  }

  const erros = {};

  Object.entries(dados).forEach(([campo, valor]) => {
    const mensagens = (Array.isArray(valor) ? valor : [valor]).filter(
      (item) => typeof item === "string" && item.trim() !== "",
    );

    if (mensagens.length > 0) {
      erros[campo] = mensagens.join(" ");
    }
  });

  return erros;
}

/*
 * Mensagem de erro dos relatórios: a função comum com os nomes dos filtros.
 * Os rótulos extras trazem o do status, que muda com a aba.
 */
export function obterMensagemErroRelatorio(
  error,
  mensagemPadrao,
  rotulosExtras = {},
) {
  return obterMensagemErro(error, mensagemPadrao, {
    ...ROTULOS_CAMPOS_RELATORIO,
    ...rotulosExtras,
  });
}

/*
 * Abre o PDF do relatório numa aba nova. A aba é aberta ainda no clique,
 * antes da espera; depois disso, o navegador pode bloqueá-la.
 */
export async function visualizarPdfRelatorio(caminho, parametros) {
  const novaAba = window.open("about:blank", "_blank");

  if (!novaAba) {
    throw new Error("Não foi possível abrir uma nova aba para visualizar o PDF.");
  }

  // A aba nova não guarda acesso a esta janela.
  novaAba.opener = null;

  try {
    const pdf = await buscarPdfRelatorio(caminho, parametros);
    const url = URL.createObjectURL(pdf);

    novaAba.location.href = url;

    // Tempo para o visualizador carregar o arquivo.
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch (error) {
    novaAba.close();

    throw error;
  }
}

/*
 * Baixa o PDF do relatório com o nome montado na tela, porque o navegador
 * não lê o nome que a API manda.
 */
export async function baixarPdfRelatorio(caminho, parametros, nomeArquivo) {
  const pdf = await buscarPdfRelatorio(caminho, parametros, true);
  const url = URL.createObjectURL(pdf);
  const link = document.createElement("a");

  link.href = url;
  link.download = nomeArquivo;

  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/*
 * O nome do arquivo do PDF, com o modo e o período da resposta.
 */
export function montarNomeArquivoRelatorio(aba, dados) {
  const abaAtual = ABAS_RELATORIO.find((item) => item.valor === aba);
  const modo = String(dados.modo || "").toLowerCase();

  return `relatorio_${abaAtual?.arquivo}_${modo}_${dados.periodo?.data_inicio}_${dados.periodo?.data_fim}.pdf`;
}
