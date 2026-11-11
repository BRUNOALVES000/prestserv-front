import React from "react";
import { Link } from "react-router-dom";

import Selo from "../comum/Selo";
import {
  MOTIVO_REPROVACAO_LABEL,
  SELO_VENCIDO_CLASSE,
  STATUS_ORCAMENTO_CLASSE,
  STATUS_ORCAMENTO_LABEL,
} from "../../constants/orcamentos";
import { formatarData, formatarValor } from "../../utils/formatacao";

const CLASSE_LINK = "text-blue-600 hover:text-blue-800 transition-colors";

/*
 * O selo do status e, no orçamento vencido, o de vencido, como na lista de
 * orçamentos.
 */
function SelosOrcamento({ orcamento }) {
  return (
    <>
      <Selo classe={STATUS_ORCAMENTO_CLASSE[orcamento.status]}>
        {STATUS_ORCAMENTO_LABEL[orcamento.status] || orcamento.status}
      </Selo>

      {orcamento.esta_vencido && (
        <Selo classe={SELO_VENCIDO_CLASSE}>Vencido</Selo>
      )}
    </>
  );
}

/*
 * O motivo da reprovação, com a descrição quando há. Vazio fora da
 * reprovação.
 */
function textoMotivo(orcamento) {
  if (!orcamento.motivo_reprovacao) {
    return "";
  }

  const rotulo =
    MOTIVO_REPROVACAO_LABEL[orcamento.motivo_reprovacao] ||
    orcamento.motivo_reprovacao;

  return orcamento.descricao_motivo_reprovacao
    ? `${rotulo} — ${orcamento.descricao_motivo_reprovacao}`
    : rotulo;
}

/*
 * Um orçamento por linha: cartões até 1280 px de largura e tabela a partir
 * disso. A coluna de valor só aparece quando a resposta traz a chave.
 */
export default function RelatorioOrcamentosAnalitico({ dados }) {
  const orcamentos = dados.orcamentos || [];

  if (orcamentos.length === 0) {
    return <div className="text-sm text-gray-600">Nenhum registro no período.</div>;
  }

  const mostrarValor = "valor_total" in orcamentos[0];

  return (
    <div className="space-y-3">
      <ul className="space-y-3 xl:hidden">
        {orcamentos.map((orcamento) => {
          const motivo = textoMotivo(orcamento);

          return (
            <li
              key={orcamento.id}
              className="border border-gray-300 bg-white rounded-lg shadow-sm p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                  to={`/orcamentos/${orcamento.id}`}
                  className={`text-sm font-semibold ${CLASSE_LINK}`}
                >
                  Nº {orcamento.id}
                </Link>

                <div className="flex flex-wrap gap-2">
                  <SelosOrcamento orcamento={orcamento} />
                </div>
              </div>

              <p className="mt-2 text-sm text-gray-900 font-medium break-words">
                {orcamento.cliente_nome || "-"}
              </p>

              <div className="mt-1 text-sm text-gray-500">
                <p>Data da proposta: {formatarData(orcamento.concluido_em)}</p>
                {mostrarValor && (
                  <p>Valor (R$): {formatarValor(orcamento.valor_total)}</p>
                )}
                <p>Decisão: {formatarData(orcamento.decisao_em)}</p>
                {motivo && <p className="break-words">Motivo: {motivo}</p>}
              </div>
            </li>
          );
        })}
      </ul>

      <div className="hidden xl:block overflow-x-auto w-full border border-gray-300 bg-white rounded-lg shadow-xl">
        <table className="w-full text-sm text-left border-collapse table-fixed">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 font-semibold whitespace-nowrap w-16">
                Nº
              </th>

              <th className="px-4 py-3 font-semibold whitespace-nowrap">
                Cliente
              </th>

              <th className="px-4 py-3 font-semibold whitespace-nowrap w-32">
                Data da proposta
              </th>

              <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-48">
                Situação
              </th>

              {mostrarValor && (
                <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-28">
                  Valor (R$)
                </th>
              )}

              <th className="px-4 py-3 font-semibold whitespace-nowrap w-28">
                Decisão
              </th>

              <th className="px-4 py-3 font-semibold whitespace-nowrap w-48">
                Motivo
              </th>
            </tr>
          </thead>

          <tbody>
            {orcamentos.map((orcamento) => {
              const motivo = textoMotivo(orcamento);

              return (
                <tr
                  key={orcamento.id}
                  className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors"
                >
                  <td className="px-4 py-3 font-medium truncate max-w-0">
                    <Link
                      to={`/orcamentos/${orcamento.id}`}
                      className={CLASSE_LINK}
                    >
                      {orcamento.id}
                    </Link>
                  </td>

                  <td
                    className="px-4 py-3 truncate max-w-0"
                    title={orcamento.cliente_nome || ""}
                  >
                    {orcamento.cliente_nome || "-"}
                  </td>

                  <td className="px-4 py-3 truncate max-w-0">
                    {formatarData(orcamento.concluido_em)}
                  </td>

                  <td className="px-4 py-3 text-center">
                    <div className="flex flex-col items-center gap-1">
                      <SelosOrcamento orcamento={orcamento} />
                    </div>
                  </td>

                  {mostrarValor && (
                    <td className="px-4 py-3 text-center">
                      {formatarValor(orcamento.valor_total)}
                    </td>
                  )}

                  <td className="px-4 py-3 truncate max-w-0">
                    {formatarData(orcamento.decisao_em)}
                  </td>

                  <td className="px-4 py-3 truncate max-w-0" title={motivo}>
                    {motivo || "-"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-500">
        Total: {orcamentos.length} orçamento(s)
      </p>
    </div>
  );
}
