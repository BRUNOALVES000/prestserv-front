import React from "react";

/*
 * Selo de ativo ou inativo, o mesmo na lista (cartão e tabela) e no
 * detalhe.
 */
export default function SeloStatusColaborador({ ativo }) {
  const classeCor = ativo
    ? "bg-green-100 text-green-700 border border-green-200"
    : "bg-gray-100 text-gray-700 border border-gray-200";

  return (
    <span
      className={`inline-flex justify-center w-16 px-2 py-1 rounded-lg text-xs ${classeCor}`}
    >
      {ativo ? "Ativo" : "Inativo"}
    </span>
  );
}
