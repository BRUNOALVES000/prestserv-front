import React from "react";

import GraficoBarras from "../comum/GraficoBarras";
import { CORES_GRAFICO } from "../../constants/graficos";
import { formatarValor } from "../../utils/formatacao";

const SERIES_GRAFICO = [
  { chave: "quantidade_itens", nome: "Itens", cor: CORES_GRAFICO.azul },
];

const SERVICOS_NO_GRAFICO = 10;

/*
 * O ranking dos serviços, na ordem da API, e os totais: cartões até 1280 px
 * de largura e tabela a partir disso. A coluna de valor só aparece quando a
 * resposta traz a chave.
 */
export default function RelatorioServicosSintetico({ dados }) {
  const servicos = dados.servicos || [];

  if (servicos.length === 0) {
    return <div className="text-sm text-gray-600">Nenhum registro no período.</div>;
  }

  const totais = dados.totais;
  const mostrarValor = Boolean(totais) && "valor_total" in totais;

  /*
   * O gráfico mostra os primeiros do ranking; a tabela mostra todos.
   */
  const primeiros = servicos.slice(0, SERVICOS_NO_GRAFICO);

  return (
    <div className="space-y-3">
      <div className="mb-6">
        <h3 className="mb-2 text-sm font-semibold text-gray-700">
          Os 10 serviços mais orçados
        </h3>

        <GraficoBarras
          dados={primeiros}
          chaveCategoria="servico_nome"
          series={SERIES_GRAFICO}
          horizontal
          altura={48 + 36 * primeiros.length}
        />
      </div>

      <ul className="space-y-3 xl:hidden">
        {servicos.map((item, indice) => (
          <li
            key={item.servico}
            className="border border-gray-300 bg-white rounded-lg shadow-sm p-4"
          >
            <p className="text-sm font-semibold text-gray-800 break-words">
              {indice + 1}º {item.servico_nome}
            </p>

            <div className="mt-1 text-sm text-gray-500">
              <p>Itens: {item.quantidade_itens}</p>
              {mostrarValor && (
                <p>Valor (R$): {formatarValor(item.valor_total)}</p>
              )}
            </div>
          </li>
        ))}

        {totais && (
          <li className="border border-gray-300 bg-gray-50 rounded-lg shadow-sm p-4">
            <p className="text-sm font-semibold text-gray-800">Totais</p>

            <div className="mt-1 text-sm text-gray-500">
              <p>Itens: {totais.quantidade_itens}</p>
              {mostrarValor && (
                <p>Valor (R$): {formatarValor(totais.valor_total)}</p>
              )}
            </div>
          </li>
        )}
      </ul>

      <div className="hidden xl:block overflow-x-auto w-full border border-gray-300 bg-white rounded-lg shadow-xl">
        <table className="w-full text-sm text-left border-collapse table-fixed">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 font-semibold whitespace-nowrap w-24">
                Posição
              </th>

              <th className="px-4 py-3 font-semibold whitespace-nowrap">
                Serviço
              </th>

              <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-28">
                Itens
              </th>

              {mostrarValor && (
                <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-32">
                  Valor (R$)
                </th>
              )}
            </tr>
          </thead>

          <tbody>
            {servicos.map((item, indice) => (
              <tr
                key={item.servico}
                className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors"
              >
                <td className="px-4 py-3 font-medium">{indice + 1}º</td>

                <td
                  className="px-4 py-3 truncate max-w-0"
                  title={item.servico_nome || ""}
                >
                  {item.servico_nome || "-"}
                </td>

                <td className="px-4 py-3 text-center">
                  {item.quantidade_itens}
                </td>

                {mostrarValor && (
                  <td className="px-4 py-3 text-center">
                    {formatarValor(item.valor_total)}
                  </td>
                )}
              </tr>
            ))}

            {totais && (
              <tr className="border-gray-300 border-b last:border-b-0 bg-gray-50 font-semibold">
                <td className="px-4 py-3" colSpan={2}>
                  Totais
                </td>

                <td className="px-4 py-3 text-center">
                  {totais.quantidade_itens}
                </td>

                {mostrarValor && (
                  <td className="px-4 py-3 text-center">
                    {formatarValor(totais.valor_total)}
                  </td>
                )}
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-500">
        Cada item é um serviço num orçamento aprovado; por isso, a quantidade de itens é também o número de orçamentos aprovados com o serviço. O valor é a soma dos subtotais.
      </p>
    </div>
  );
}
