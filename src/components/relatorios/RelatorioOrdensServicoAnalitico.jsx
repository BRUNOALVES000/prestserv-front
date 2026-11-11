import React from "react";
import { Link } from "react-router-dom";

import Selo from "../comum/Selo";
import { useAuth } from "../../contexts/AuthContext";
import {
  SELO_ATRASADA_CLASSE,
  STATUS_ORDEM_SERVICO_CLASSE,
  STATUS_ORDEM_SERVICO_LABEL,
} from "../../constants/ordensServico";
import { PERMISSAO } from "../../constants/permissoes";
import { SEM_TECNICO_LABEL } from "../../constants/relatorios";
import { formatarData, formatarDuracao } from "../../utils/formatacao";
import { temPermissao } from "../../utils/permissoes";

const CLASSE_LINK = "text-blue-600 hover:text-blue-800 transition-colors";

/*
 * O selo do status e, na ordem de serviço atrasada, o de atraso.
 */
function SelosOrdemServico({ ordemServico }) {
  return (
    <>
      <Selo classe={STATUS_ORDEM_SERVICO_CLASSE[ordemServico.status]}>
        {STATUS_ORDEM_SERVICO_LABEL[ordemServico.status] ||
          ordemServico.status}
      </Selo>

      {ordemServico.atrasada && (
        <Selo classe={SELO_ATRASADA_CLASSE}>Atrasada</Selo>
      )}
    </>
  );
}

/*
 * O orçamento de origem, com link só para quem abre qualquer orçamento,
 * como no detalhe da ordem de serviço.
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

/*
 * Uma ordem de serviço por linha: cartões até 1280 px de largura e tabela a
 * partir disso. Nos relatórios, as datas aparecem só com o dia. O tempo
 * aparece como "-" na ordem de serviço que nunca começou.
 */
export default function RelatorioOrdensServicoAnalitico({ dados }) {
  const { usuario } = useAuth();
  const ordensServico = dados.ordens_servico || [];

  if (ordensServico.length === 0) {
    return <div className="text-sm text-gray-600">Nenhum registro no período.</div>;
  }

  const podeAbrirOrcamento =
    temPermissao(usuario, PERMISSAO.VER_ORCAMENTOS) &&
    temPermissao(usuario, PERMISSAO.VER_TODOS_ORCAMENTOS);

  return (
    <div className="space-y-3">
      <ul className="space-y-3 xl:hidden">
        {ordensServico.map((ordemServico) => (
          <li
            key={ordemServico.id}
            className="border border-gray-300 bg-white rounded-lg shadow-sm p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link
                to={`/ordens-servico/${ordemServico.id}`}
                className={`text-sm font-semibold ${CLASSE_LINK}`}
              >
                Nº {ordemServico.id}
              </Link>

              <div className="flex flex-wrap gap-2">
                <SelosOrdemServico ordemServico={ordemServico} />
              </div>
            </div>

            <p className="mt-2 text-sm text-gray-900 font-medium break-words">
              {ordemServico.cliente_nome || "-"}
            </p>

            <div className="mt-1 text-sm text-gray-500">
              <p>
                Orçamento:{" "}
                <NumeroOrcamento
                  orcamento={ordemServico.orcamento}
                  podeAbrir={podeAbrirOrcamento}
                />
              </p>
              <p>
                Técnico:{" "}
                {ordemServico.tecnico_responsavel_nome || SEM_TECNICO_LABEL}
              </p>
              <p>Criada em: {formatarData(ordemServico.criado_em)}</p>
              <p>Data prevista: {formatarData(ordemServico.data_prevista)}</p>
              <p>Concluída em: {formatarData(ordemServico.concluido_em)}</p>
              <p>
                Tempo efetivo:{" "}
                {formatarDuracao(ordemServico.tempo_efetivo_segundos)}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden xl:block overflow-x-auto w-full border border-gray-300 bg-white rounded-lg shadow-xl">
        <table className="w-full text-sm text-left border-collapse table-fixed">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 font-semibold whitespace-nowrap w-16">
                Nº
              </th>

              <th className="px-4 py-3 font-semibold whitespace-nowrap w-20">
                Orç.
              </th>

              <th className="px-4 py-3 font-semibold whitespace-nowrap">
                Cliente
              </th>

              <th className="px-4 py-3 font-semibold whitespace-nowrap">
                Técnico
              </th>

              <th className="px-4 py-3 font-semibold whitespace-nowrap w-28">
                Criada
              </th>

              <th className="px-4 py-3 font-semibold whitespace-nowrap w-28">
                Prevista
              </th>

              <th className="px-4 py-3 font-semibold whitespace-nowrap w-28">
                Concluída
              </th>

              <th className="px-4 py-3 font-semibold whitespace-nowrap w-36">
                Tempo
              </th>

              <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-44">
                Status
              </th>
            </tr>
          </thead>

          <tbody>
            {ordensServico.map((ordemServico) => {
              const tecnico =
                ordemServico.tecnico_responsavel_nome || SEM_TECNICO_LABEL;

              return (
                <tr
                  key={ordemServico.id}
                  className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors"
                >
                  <td className="px-4 py-3 font-medium truncate max-w-0">
                    <Link
                      to={`/ordens-servico/${ordemServico.id}`}
                      className={CLASSE_LINK}
                    >
                      {ordemServico.id}
                    </Link>
                  </td>

                  <td className="px-4 py-3 truncate max-w-0">
                    {podeAbrirOrcamento ? (
                      <Link
                        to={`/orcamentos/${ordemServico.orcamento}`}
                        className={CLASSE_LINK}
                      >
                        {ordemServico.orcamento}
                      </Link>
                    ) : (
                      ordemServico.orcamento
                    )}
                  </td>

                  <td
                    className="px-4 py-3 truncate max-w-0"
                    title={ordemServico.cliente_nome || ""}
                  >
                    {ordemServico.cliente_nome || "-"}
                  </td>

                  <td className="px-4 py-3 truncate max-w-0" title={tecnico}>
                    {tecnico}
                  </td>

                  <td className="px-4 py-3 truncate max-w-0">
                    {formatarData(ordemServico.criado_em)}
                  </td>

                  <td className="px-4 py-3 truncate max-w-0">
                    {formatarData(ordemServico.data_prevista)}
                  </td>

                  <td className="px-4 py-3 truncate max-w-0">
                    {formatarData(ordemServico.concluido_em)}
                  </td>

                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatarDuracao(ordemServico.tempo_efetivo_segundos)}
                  </td>

                  <td className="px-4 py-3 text-center">
                    <div className="flex flex-col items-center gap-1">
                      <SelosOrdemServico ordemServico={ordemServico} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-500">
        Total: {ordensServico.length} ordem(ns) de serviço
      </p>
    </div>
  );
}
