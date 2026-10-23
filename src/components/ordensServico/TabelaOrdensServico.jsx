import React from "react";
import { Link } from "react-router-dom";

import Selo from "../comum/Selo";
import IconeAcaoOrdemServico from "./IconeAcaoOrdemServico";
import {
  SELO_URGENTE_CLASSE,
  STATUS_EM_ABERTO,
  STATUS_ORDEM_SERVICO_CLASSE,
  STATUS_ORDEM_SERVICO_LABEL,
} from "../../constants/ordensServico";
import { formatarData } from "../../utils/formatacao";
import { obterAcaoPrincipal } from "../../utils/ordemServicoAcoes";

/*
 * Botão da ação principal do status, ao lado do ícone de detalhes. Só
 * aparece para quem pode fazê-la.
 */
const CLASSE_BOTAO_VERDE =
  "p-2 text-green-600 hover:text-green-800 hover:bg-green-100 rounded-full transition-colors focus:bg-green-100 focus:outline-none flex justify-center items-center";

const BOTAO_ACAO_PRINCIPAL = {
  DEFINIR: {
    titulo: "Definir ordem de serviço",
    classe:
      "p-2 text-yellow-600 hover:text-yellow-800 hover:bg-yellow-100 rounded-full transition-colors focus:bg-yellow-100 focus:outline-none flex justify-center items-center",
  },

  INICIAR: { titulo: "Iniciar execução", classe: CLASSE_BOTAO_VERDE },

  PAUSAR: {
    titulo: "Pausar ordem de serviço",
    classe:
      "p-2 text-amber-600 hover:text-amber-800 hover:bg-amber-100 rounded-full transition-colors focus:bg-amber-100 focus:outline-none flex justify-center items-center",
  },

  CONTINUAR: { titulo: "Continuar execução", classe: CLASSE_BOTAO_VERDE },
};

/*
 * O selo do status e, nas ordens de serviço em aberto, o de urgente.
 */
function SelosOrdemServico({ ordemServico }) {
  const urgente =
    ordemServico.prioridade === "URGENTE" &&
    STATUS_EM_ABERTO.includes(ordemServico.status);

  return (
    <>
      <Selo classe={STATUS_ORDEM_SERVICO_CLASSE[ordemServico.status]}>
        {STATUS_ORDEM_SERVICO_LABEL[ordemServico.status] ||
          ordemServico.status}
      </Selo>

      {urgente && <Selo classe={SELO_URGENTE_CLASSE}>Urgente</Selo>}
    </>
  );
}

function AcoesOrdemServico({ ordemServico, usuario, onAcao }) {
  const acaoPrincipal = obterAcaoPrincipal(ordemServico, usuario);
  const botao = BOTAO_ACAO_PRINCIPAL[acaoPrincipal];

  return (
    <div className="flex items-center justify-end xl:justify-center gap-2">
      <Link
        to={`/ordens-servico/${ordemServico.id}`}
        title="Ver detalhes"
        aria-label={`Ver detalhes da ordem de serviço Nº ${ordemServico.id}`}
        className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors flex items-center justify-center focus:outline-none focus:bg-blue-100"
      >
        <IconeAcaoOrdemServico acao="DETALHES" />
      </Link>

      {botao && (
        <button
          type="button"
          onClick={() => onAcao(ordemServico, acaoPrincipal)}
          title={botao.titulo}
          aria-label={`${botao.titulo} Nº ${ordemServico.id}`}
          className={botao.classe}
        >
          <IconeAcaoOrdemServico acao={acaoPrincipal} />
        </button>
      )}
    </div>
  );
}

/*
 * Cartões até 1280 px de largura e tabela a partir disso. Com a barra
 * lateral aberta, telas menores não comportam as colunas da tabela.
 */
export default function TabelaOrdensServico({
  ordensServico,
  usuario,
  onAcao,
}) {
  return (
    <>
      <ul className="space-y-3 xl:hidden">
        {ordensServico.map((ordemServico) => (
          <li
            key={ordemServico.id}
            className="border border-gray-300 bg-white rounded-lg shadow-sm p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-gray-800">
                Nº {ordemServico.id}
              </span>

              <div className="flex flex-wrap gap-2">
                <SelosOrdemServico ordemServico={ordemServico} />
              </div>
            </div>

            <p className="mt-2 text-sm text-gray-900 font-medium break-words">
              {ordemServico.cliente_nome || "-"}
            </p>

            <div className="mt-1 text-sm text-gray-500">
              <p>Técnico: {ordemServico.tecnico_responsavel_nome || "-"}</p>
              <p>Data prevista: {formatarData(ordemServico.data_prevista)}</p>
            </div>

            <div className="mt-3">
              <AcoesOrdemServico
                ordemServico={ordemServico}
                usuario={usuario}
                onAcao={onAcao}
              />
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

              <th className="px-4 py-3 font-semibold whitespace-nowrap">
                Cliente
              </th>

              <th className="px-4 py-3 font-semibold whitespace-nowrap w-48">
                Técnico
              </th>

              <th className="px-4 py-3 font-semibold whitespace-nowrap w-32">
                Data prevista
              </th>

              <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-48">
                Status
              </th>

              <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-32">
                Ações
              </th>
            </tr>
          </thead>

          <tbody>
            {ordensServico.map((ordemServico) => (
              <tr
                key={ordemServico.id}
                className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors"
              >
                <td className="px-4 py-3 font-medium truncate max-w-0">
                  {ordemServico.id}
                </td>

                <td
                  className="px-4 py-3 truncate max-w-0"
                  title={ordemServico.cliente_nome || ""}
                >
                  {ordemServico.cliente_nome || "-"}
                </td>

                <td
                  className="px-4 py-3 truncate max-w-0"
                  title={ordemServico.tecnico_responsavel_nome || ""}
                >
                  {ordemServico.tecnico_responsavel_nome || "-"}
                </td>

                <td className="px-4 py-3 truncate max-w-0">
                  {formatarData(ordemServico.data_prevista)}
                </td>

                <td className="px-4 py-3 text-center">
                  <div className="flex flex-col items-center gap-1">
                    <SelosOrdemServico ordemServico={ordemServico} />
                  </div>
                </td>

                <td className="px-4 py-3">
                  <AcoesOrdemServico
                    ordemServico={ordemServico}
                    usuario={usuario}
                    onAcao={onAcao}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
