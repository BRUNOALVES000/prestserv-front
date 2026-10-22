import React, { useEffect } from "react";

/*
 * Estrutura comum dos modais: fundo escuro e caixa com título, subtítulo
 * e botão de fechar. Esc e o clique fora da caixa fecham o modal, menos
 * durante um envio (bloqueado). Quem usa monta este componente só
 * enquanto o modal está aberto, para cada abertura começar com o estado
 * limpo.
 */
export default function Modal({
  titulo,
  subtitulo,
  onFechar,
  bloqueado = false,
  largura = "max-w-xl",
  children,
}) {
  useEffect(() => {
    function fecharComEscape(event) {
      if (event.key === "Escape" && !bloqueado) {
        onFechar();
      }
    }

    document.addEventListener("keydown", fecharComEscape);

    return () => {
      document.removeEventListener("keydown", fecharComEscape);
    };
  }, [bloqueado, onFechar]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !bloqueado) {
          onFechar();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        className={`w-full ${largura} max-h-[90vh] md:ml-64 bg-white rounded-lg shadow-xl overflow-y-auto`}
      >
        <div className="p-5">
          {/* Cabeçalho */}
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">{titulo}</h2>

              {subtitulo && (
                <p className="text-sm text-gray-500 mt-1">{subtitulo}</p>
              )}
            </div>

            <button
              type="button"
              onClick={onFechar}
              disabled={bloqueado}
              title="Fechar"
              aria-label="Fechar"
              className="p-1 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors focus:outline-none focus:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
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
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
