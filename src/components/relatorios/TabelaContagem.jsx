import React from "react";

import Selo from "../comum/Selo";

/*
 * Tabela de duas colunas, com o rótulo e a quantidade, e a linha do total
 * quando há total. Fica como tabela em todas as larguras.
 */
export default function TabelaContagem({ titulo, rotuloColuna, linhas, total }) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold text-gray-700">{titulo}</h3>

      <div className="overflow-x-auto w-full border border-gray-300 bg-white rounded-lg shadow-xl">
        <table className="w-full text-sm text-left border-collapse table-fixed">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 font-semibold whitespace-nowrap">
                {rotuloColuna}
              </th>

              <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-28">
                Quantidade
              </th>
            </tr>
          </thead>

          <tbody>
            {linhas.map((linha) => (
              <tr
                key={linha.chave}
                className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors"
              >
                <td className="px-4 py-3">
                  {linha.classeSelo ? (
                    <Selo classe={linha.classeSelo}>{linha.rotulo}</Selo>
                  ) : (
                    linha.rotulo
                  )}
                </td>

                <td className="px-4 py-3 text-center">{linha.quantidade}</td>
              </tr>
            ))}

            {total !== undefined && total !== null && (
              <tr className="border-gray-300 border-b last:border-b-0 bg-gray-50 font-semibold">
                <td className="px-4 py-3">Total</td>
                <td className="px-4 py-3 text-center">{total}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
