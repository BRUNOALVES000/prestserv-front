import React from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../../contexts/AuthContext";
import { UNIDADE_MEDIDA_ITEM_LABEL } from "../../constants/orcamentos";
import { PERMISSAO } from "../../constants/permissoes";
import {
  formatarData,
  formatarQuantidade,
  formatarValor,
} from "../../utils/formatacao";
import { temPermissao } from "../../utils/permissoes";

const CLASSE_LINK = "text-blue-600 hover:text-blue-800 transition-colors";

/*
 * O orçamento do item, com link só para quem abre qualquer orçamento, como
 * no relatório de ordens de serviço.
 */
function NumeroOrcamento({ orcamento, podeAbrir }) {
  return podeAbrir ? (
    <Link to={`/orcamentos/${orcamento}`} className={CLASSE_LINK}>
      Nº {orcamento}
    </Link>
  ) : (
    <>Nº {orcamento}</>
  );
}

function rotuloUnidade(unidade) {
  return UNIDADE_MEDIDA_ITEM_LABEL[unidade] || unidade || "-";
}

/*
 * Um item por linha: cartões até 1280 px de largura e tabela a partir
 * disso. A coluna de valor só aparece quando a resposta traz a chave.
 */
export default function RelatorioServicosAnalitico({ dados }) {
  const { usuario } = useAuth();
  const itens = dados.itens || [];

  if (itens.length === 0) {
    return <div className="text-sm text-gray-600">Nenhum registro no período.</div>;
  }

  const mostrarValor = "valor" in itens[0];
  const podeAbrirOrcamento =
    temPermissao(usuario, PERMISSAO.VER_ORCAMENTOS) &&
    temPermissao(usuario, PERMISSAO.VER_TODOS_ORCAMENTOS);

  return (
    <div className="space-y-3">
      <ul className="space-y-3 xl:hidden">
        {itens.map((item) => (
          <li
            key={`${item.servico}-${item.orcamento}`}
            className="border border-gray-300 bg-white rounded-lg shadow-sm p-4"
          >
            <p className="text-sm font-semibold text-gray-800 break-words">
              {item.servico_nome || "-"}
            </p>

            <div className="mt-1 text-sm text-gray-500">
              <p>
                Orçamento:{" "}
                <NumeroOrcamento
                  orcamento={item.orcamento}
                  podeAbrir={podeAbrirOrcamento}
                />
              </p>
              <p className="break-words">Cliente: {item.cliente_nome || "-"}</p>
              <p>Aprovado em: {formatarData(item.decisao_em)}</p>
              <p>
                Quantidade: {formatarQuantidade(item.quantidade)} (
                {rotuloUnidade(item.unidade_medida)})
              </p>
              {mostrarValor && <p>Valor (R$): {formatarValor(item.valor)}</p>}
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden xl:block overflow-x-auto w-full border border-gray-300 bg-white rounded-lg shadow-xl">
        <table className="w-full text-sm text-left border-collapse table-fixed">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 font-semibold whitespace-nowrap">
                Serviço
              </th>

              <th className="px-4 py-3 font-semibold whitespace-nowrap w-24">
                Orçamento
              </th>

              <th className="px-4 py-3 font-semibold whitespace-nowrap">
                Cliente
              </th>

              <th className="px-4 py-3 font-semibold whitespace-nowrap w-28">
                Aprovado em
              </th>

              <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-28">
                Quantidade
              </th>

              <th className="px-4 py-3 font-semibold whitespace-nowrap w-36">
                Unidade
              </th>

              {mostrarValor && (
                <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-28">
                  Valor (R$)
                </th>
              )}
            </tr>
          </thead>

          <tbody>
            {itens.map((item) => (
              <tr
                key={`${item.servico}-${item.orcamento}`}
                className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors"
              >
                <td
                  className="px-4 py-3 truncate max-w-0"
                  title={item.servico_nome || ""}
                >
                  {item.servico_nome || "-"}
                </td>

                <td className="px-4 py-3 truncate max-w-0">
                  {podeAbrirOrcamento ? (
                    <Link
                      to={`/orcamentos/${item.orcamento}`}
                      className={CLASSE_LINK}
                    >
                      {item.orcamento}
                    </Link>
                  ) : (
                    item.orcamento
                  )}
                </td>

                <td
                  className="px-4 py-3 truncate max-w-0"
                  title={item.cliente_nome || ""}
                >
                  {item.cliente_nome || "-"}
                </td>

                <td className="px-4 py-3 truncate max-w-0">
                  {formatarData(item.decisao_em)}
                </td>

                <td className="px-4 py-3 text-center">
                  {formatarQuantidade(item.quantidade)}
                </td>

                <td
                  className="px-4 py-3 truncate max-w-0"
                  title={rotuloUnidade(item.unidade_medida)}
                >
                  {rotuloUnidade(item.unidade_medida)}
                </td>

                {mostrarValor && (
                  <td className="px-4 py-3 text-center">
                    {formatarValor(item.valor)}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-500">Total: {itens.length} item(ns)</p>
    </div>
  );
}
