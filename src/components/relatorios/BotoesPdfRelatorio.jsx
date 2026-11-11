import React, { useState } from "react";

import CaixaMensagem from "../comum/CaixaMensagem";
import {
  baixarPdfRelatorio,
  montarNomeArquivoRelatorio,
  obterMensagemErroRelatorio,
  visualizarPdfRelatorio,
} from "../../utils/relatorios";

/*
 * Os botões de visualizar e de baixar o PDF do relatório na tela, com a
 * consulta desse resultado. Assim, o PDF tem sempre os números da tela.
 */
export default function BotoesPdfRelatorio({ aba, consulta, dados }) {
  const [acao, setAcao] = useState(null);
  const [erro, setErro] = useState(null);

  const parametros = Object.fromEntries(new URLSearchParams(consulta));

  async function visualizar() {
    setErro(null);
    setAcao("VISUALIZAR");

    try {
      await visualizarPdfRelatorio(aba, parametros);
    } catch (error) {
      console.error("Erro ao visualizar o PDF do relatório:", error);

      setErro(
        obterMensagemErroRelatorio(
          error,
          "Não foi possível visualizar o PDF do relatório.",
        ),
      );
    } finally {
      setAcao(null);
    }
  }

  async function baixar() {
    setErro(null);
    setAcao("BAIXAR");

    try {
      await baixarPdfRelatorio(
        aba,
        parametros,
        montarNomeArquivoRelatorio(aba, dados),
      );
    } catch (error) {
      console.error("Erro ao baixar o PDF do relatório:", error);

      setErro(
        obterMensagemErroRelatorio(
          error,
          "Não foi possível baixar o PDF do relatório.",
        ),
      );
    } finally {
      setAcao(null);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-end gap-1">
        <button
          type="button"
          onClick={visualizar}
          disabled={acao !== null}
          title="Visualizar PDF"
          aria-label="Visualizar PDF"
          className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-full transition-colors focus:bg-blue-100 focus:outline-none flex justify-center items-center disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="size-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M14 3v4a1 1 0 0 0 1 1h4"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 12v-7a2 2 0 0 1 2 -2h7l5 5v4"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 18h1.5a1.5 1.5 0 0 0 0 -3h-1.5v6"
            />
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 18h2" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M20 15h-3v6" />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M11 15v6h1a2 2 0 0 0 2 -2v-2a2 2 0 0 0 -2 -2h-1"
            />
          </svg>
        </button>

        <button
          type="button"
          onClick={baixar}
          disabled={acao !== null}
          title="Baixar PDF"
          aria-label="Baixar PDF"
          className="p-2 text-yellow-600 hover:text-yellow-800 hover:bg-yellow-100 rounded-full transition-colors focus:bg-yellow-100 focus:outline-none flex justify-center items-center disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="size-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-4.5-6L12 15m0 0-4.5-4.5M12 15V3"
            />
          </svg>
        </button>
      </div>

      {erro && <CaixaMensagem className="mt-2">{erro}</CaixaMensagem>}
    </div>
  );
}
