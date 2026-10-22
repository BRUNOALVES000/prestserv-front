import React, { useState } from "react";

import Modal from "./Modal";
import CaixaMensagem from "./CaixaMensagem";
import { obterMensagemErro } from "../../utils/mensagensErro";

/*
 * Cores do botão e da caixa da pergunta, as mesmas dos modais que já
 * pedem confirmação.
 */
const CORES = {
  verde: {
    caixa: "border border-green-300 bg-green-50 rounded-lg p-4",
    botao:
      "px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium outline-none focus:bg-green-700 focus:ring-2 focus:ring-green-500",
  },

  vermelho: {
    caixa: "border border-red-300 bg-red-50 rounded-lg p-4",
    botao:
      "px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium outline-none focus:bg-red-700 focus:ring-2 focus:ring-red-500",
  },
};

function ConteudoModalConfirmacao({
  onFechar,
  onConfirmar,
  titulo,
  subtitulo,
  pergunta,
  detalhe,
  textoBotao,
  textoBotaoEnviando,
  textoFechar,
  cor,
  mensagemErroPadrao,
  rotulosCampos,
}) {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);

  const cores = CORES[cor] || CORES.verde;

  async function confirmar() {
    setErro(null);
    setEnviando(true);

    try {
      await onConfirmar();
      onFechar();
    } catch (error) {
      console.error("Erro ao confirmar a ação:", error);

      setErro(obterMensagemErro(error, mensagemErroPadrao, rotulosCampos));
      setEnviando(false);
    }
  }

  return (
    <Modal
      titulo={titulo}
      subtitulo={subtitulo}
      onFechar={onFechar}
      bloqueado={enviando}
    >
      <div className={cores.caixa}>
        <p className="text-sm text-gray-800">{pergunta}</p>

        {detalhe && <p className="text-sm text-gray-600 mt-2">{detalhe}</p>}
      </div>

      {erro && <CaixaMensagem className="mt-4">{erro}</CaixaMensagem>}

      {/* Rodapé */}
      <div className="flex justify-end gap-2 mt-5 pt-4 border-t border-gray-300">
        <button
          type="button"
          onClick={onFechar}
          disabled={enviando}
          className="px-4 py-2 border border-gray-300 bg-gray-200 text-gray-600 rounded hover:bg-gray-300 transition-colors text-sm font-medium outline-none focus:bg-gray-300 focus:ring-2 focus:ring-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {textoFechar}
        </button>

        <button
          type="button"
          onClick={confirmar}
          disabled={enviando}
          className={cores.botao}
        >
          {enviando ? textoBotaoEnviando : textoBotao}
        </button>
      </div>
    </Modal>
  );
}

/*
 * Modal genérico de confirmação, para ações sem formulário. Montado só
 * com o modal aberto: cada abertura começa sem erro. O onConfirmar faz a
 * ação; se ele lançar um erro, a mensagem aparece no modal, que continua
 * aberto.
 */
export default function ModalConfirmacao({
  estaAberto,
  onFechar,
  onConfirmar,
  titulo,
  subtitulo,
  pergunta,
  detalhe,
  textoBotao = "Confirmar",
  textoBotaoEnviando = "Confirmando...",
  textoFechar = "Cancelar",
  cor = "verde",
  mensagemErroPadrao = "Não foi possível concluir a operação.",
  rotulosCampos = {},
}) {
  if (!estaAberto) {
    return null;
  }

  return (
    <ConteudoModalConfirmacao
      onFechar={onFechar}
      onConfirmar={onConfirmar}
      titulo={titulo}
      subtitulo={subtitulo}
      pergunta={pergunta}
      detalhe={detalhe}
      textoBotao={textoBotao}
      textoBotaoEnviando={textoBotaoEnviando}
      textoFechar={textoFechar}
      cor={cor}
      mensagemErroPadrao={mensagemErroPadrao}
      rotulosCampos={rotulosCampos}
    />
  );
}
