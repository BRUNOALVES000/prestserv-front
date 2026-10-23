import React from "react";

/*
 * Selo de status ou de destaque. A classe traz o fundo, o texto e a borda,
 * no formato das constantes de rótulos.
 */
export default function Selo({
  classe = "bg-gray-100 text-gray-700 border-gray-200",
  children,
}) {
  return (
    <span
      className={`inline-flex justify-center px-3 py-0.5 text-xs font-semibold rounded-lg border ${classe}`}
    >
      {children}
    </span>
  );
}
