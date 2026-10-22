import React from "react";

/*
 * Traços dos ícones usados nas ações da ordem de serviço, no mesmo
 * desenho (contorno de 24 px) dos demais ícones do sistema.
 */
const TRACO_PLAY =
  "M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z";

const TRACOS = {
  VOLTAR: ["M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"],
  DETALHES: [
    "M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z",
    "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  ],
  DEFINIR: [
    "M9 12.75 11.25 15 15 9.75M9 3.75h6M10.5 3.75v-1.5h3v1.5M6.75 5.25h10.5A2.25 2.25 0 0 1 19.5 7.5v12A2.25 2.25 0 0 1 17.25 21H6.75A2.25 2.25 0 0 1 4.5 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25Z",
  ],
  REDEFINIR: [
    "m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10",
  ],
  CANCELAR: [
    "m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  ],
  INICIAR: [TRACO_PLAY],
  CONTINUAR: [TRACO_PLAY],
  PAUSAR: ["M15.75 5.25v13.5m-7.5-13.5v13.5"],
};

export default function IconeAcaoOrdemServico({ acao, className = "size-6" }) {
  const tracos = TRACOS[acao] || [];

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className={className}
      aria-hidden="true"
    >
      {tracos.map((traco) => (
        <path
          key={traco}
          strokeLinecap="round"
          strokeLinejoin="round"
          d={traco}
        />
      ))}
    </svg>
  );
}
