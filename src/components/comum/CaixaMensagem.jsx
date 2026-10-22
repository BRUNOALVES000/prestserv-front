import React from "react";

/*
 * Caixa de mensagem das telas.
 * - Erro: com título, o título diz o que falhou e o texto traz o motivo;
 *   sem título, só o texto.
 * - Sucesso: o texto, com o botão de fechar quando há onFechar.
 */
export default function CaixaMensagem({
  tipo = "erro",
  titulo,
  onFechar,
  className = "",
  children,
}) {
  if (tipo === "sucesso") {
    return (
      <div
        className={`bg-green-50 border-l-4 border-green-500 p-4 rounded-md shadow-sm text-sm font-bold text-green-800 flex justify-between ${className}`}
      >
        <span>{children}</span>

        {onFechar && (
          <button
            type="button"
            onClick={onFechar}
            title="Fechar mensagem"
            aria-label="Fechar mensagem"
            className="text-green-700 hover:text-green-900 shrink-0"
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
        )}
      </div>
    );
  }

  return (
    <div
      className={`bg-red-50 border-l-4 border-red-500 p-4 rounded-md ${className}`}
    >
      {titulo && <p className="text-sm font-bold text-red-800">{titulo}</p>}

      {children && (
        <p
          className={
            titulo
              ? "mt-1 text-sm text-red-700"
              : "text-sm font-medium text-red-700"
          }
        >
          {children}
        </p>
      )}
    </div>
  );
}
