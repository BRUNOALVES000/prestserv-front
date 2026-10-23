import React from "react";

/*
 * Rótulo e valor de um campo exibido em modo de leitura.
 */
export default function Campo({ rotulo, classeValor = "", children }) {
  return (
    <div>
      <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
        {rotulo}
      </span>

      <span className={`text-gray-900 font-medium ${classeValor}`}>
        {children}
      </span>
    </div>
  );
}
