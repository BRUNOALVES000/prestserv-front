import React, { useEffect, useRef, useState } from "react";

import ClienteForm from "../ClienteForm";

import { criarCliente } from "../../api/clientes";

/*
 * Conteúdo do modal, montado só enquanto ele está aberto.
 * Assim cada abertura começa com o formulário em branco.
 */
function ConteudoModalCadastroCliente({ onFechar, onCadastrado }) {
  const [enviando, setEnviando] = useState(false);
  const caixaRef = useRef(null);

  /*
   * Com uma confirmação aberta dentro do formulário, como a da remoção de
   * um endereço, o Esc fecha só ela. Esta escuta fica na fase de captura
   * para rodar antes da escuta da confirmação: se a confirmação fechasse
   * primeiro, o cadastro não a encontraria mais e fecharia junto.
   */
  useEffect(() => {
    function fecharComEscape(event) {
      const confirmacaoAberta =
        caixaRef.current?.querySelector('[role="dialog"]');

      if (event.key === "Escape" && !enviando && !confirmacaoAberta) {
        onFechar();
      }
    }

    document.addEventListener("keydown", fecharComEscape, true);

    return () => {
      document.removeEventListener("keydown", fecharComEscape, true);
    };
  }, [enviando, onFechar]);

  /*
   * Cria o cliente com a mesma chamada da tela de cadastro.
   * Enquanto o envio está em andamento, o modal não fecha. Em caso
   * de erro, a caixa volta ao topo, onde o formulário mostra as
   * mensagens da API.
   */
  async function cadastrar(payload) {
    setEnviando(true);

    try {
      return await criarCliente(payload);
    } catch (error) {
      caixaRef.current?.scrollTo({ top: 0 });

      throw error;
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !enviando) {
          onFechar();
        }
      }}
    >
      <div
        ref={caixaRef}
        className="relative w-full max-w-4xl max-h-[90vh] md:ml-64 bg-white rounded-lg shadow-xl overflow-y-auto"
      >
        <button
          type="button"
          onClick={onFechar}
          disabled={enviando}
          title="Fechar"
          className="absolute top-4 right-4 p-1 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors focus:outline-none focus:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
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
              d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
            />
          </svg>
        </button>

        <div className="p-4">
          <ClienteForm
            onSubmit={cadastrar}
            onSalvo={onCadastrado}
            onCancelar={onFechar}
          />
        </div>
      </div>
    </div>
  );
}

export default function ModalCadastroCliente({
  estaAberto,
  onFechar,
  onCadastrado,
}) {
  if (!estaAberto) {
    return null;
  }

  return (
    <ConteudoModalCadastroCliente
      onFechar={onFechar}
      onCadastrado={onCadastrado}
    />
  );
}
