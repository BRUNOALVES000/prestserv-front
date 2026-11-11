import React from "react";

import { MODO_RELATORIO_LABEL } from "../../constants/relatorios";

const CLASSE_ATIVO = "px-4 py-2 text-sm font-medium bg-blue-600 text-white";

const CLASSE_INATIVO =
  "px-4 py-2 text-sm font-medium bg-white text-gray-700 hover:bg-gray-100 transition-colors";

/*
 * Os botões do modo do relatório, lado a lado.
 */
export default function SeletorModoRelatorio({ modo, onTrocar, desabilitado }) {
  return (
    <div className="inline-flex rounded-lg border border-gray-300 overflow-hidden">
      {Object.entries(MODO_RELATORIO_LABEL).map(([valor, rotulo]) => (
        <button
          key={valor}
          type="button"
          aria-pressed={modo === valor}
          disabled={desabilitado}
          onClick={() => onTrocar(valor)}
          className={modo === valor ? CLASSE_ATIVO : CLASSE_INATIVO}
        >
          {rotulo}
        </button>
      ))}
    </div>
  );
}
