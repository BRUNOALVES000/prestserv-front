import React from "react";

/*
 * Traços dos ícones usados nas ações da ordem de serviço, no mesmo
 * desenho (contorno de 24 px) dos demais ícones do sistema.
 */
const TRACOS = {
  VOLTAR: ["M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"],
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
