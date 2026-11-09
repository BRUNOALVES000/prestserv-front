import React from "react";

import { SEM_TECNICO_LABEL } from "../../constants/relatorios";
import { formatarDuracao } from "../../utils/formatacao";

/*
 * As colunas de contagem, na ordem da tabela e dos cartões.
 */
const CONTAGENS = [
  { chave: "concluidas", rotulo: "Concluídas" },
  { chave: "em_aberto", rotulo: "Em aberto" },
  { chave: "atrasadas", rotulo: "Atrasadas" },
  { chave: "canceladas", rotulo: "Canceladas" },
];

function LinhasCartao({ linha }) {
  return (
    <div className="mt-1 text-sm text-gray-500">
      {CONTAGENS.map((contagem) => (
        <p key={contagem.chave}>
          {contagem.rotulo}: {linha[contagem.chave]}
        </p>
      ))}
      <p>
        Tempo efetivo médio: {formatarDuracao(linha.tempo_efetivo_medio_segundos)}
      </p>
    </div>
  );
}

function CelulasContagem({ linha }) {
  return (
    <>
      {CONTAGENS.map((contagem) => (
        <td key={contagem.chave} className="px-4 py-3 text-center">
          {linha[contagem.chave]}
        </td>
      ))}

      <td className="px-4 py-3 text-center">
        {formatarDuracao(linha.tempo_efetivo_medio_segundos)}
      </td>
    </>
  );
}

/*
 * As contagens de cada técnico e os totais: cartões até 1280 px de largura
 * e tabela a partir disso. A linha sem técnico reúne as ordens de serviço
 * ainda em definição.
 */
export default function RelatorioOrdensServicoSintetico({ dados }) {
  const tecnicos = dados.tecnicos || [];

  if (tecnicos.length === 0) {
    return <div className="text-sm text-gray-600">Nenhum registro no período.</div>;
  }

  const totais = dados.totais;

  return (
    <div className="space-y-3">
      <ul className="space-y-3 xl:hidden">
        {tecnicos.map((linha) => (
          <li
            key={linha.tecnico_responsavel ?? "sem-tecnico"}
            className="border border-gray-300 bg-white rounded-lg shadow-sm p-4"
          >
            <p className="text-sm font-semibold text-gray-800 break-words">
              {linha.tecnico_responsavel_nome || SEM_TECNICO_LABEL}
            </p>

            <LinhasCartao linha={linha} />
          </li>
        ))}

        {totais && (
          <li className="border border-gray-300 bg-gray-50 rounded-lg shadow-sm p-4">
            <p className="text-sm font-semibold text-gray-800">Totais</p>

            <LinhasCartao linha={totais} />
          </li>
        )}
      </ul>

      <div className="hidden xl:block overflow-x-auto w-full border border-gray-300 bg-white rounded-lg shadow-xl">
        <table className="w-full text-sm text-left border-collapse table-fixed">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 font-semibold whitespace-nowrap">
                Técnico
              </th>

              {CONTAGENS.map((contagem) => (
                <th
                  key={contagem.chave}
                  className="px-4 py-3 font-semibold whitespace-nowrap text-center w-28"
                >
                  {contagem.rotulo}
                </th>
              ))}

              <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-40">
                Tempo efetivo médio
              </th>
            </tr>
          </thead>

          <tbody>
            {tecnicos.map((linha) => {
              const nome = linha.tecnico_responsavel_nome || SEM_TECNICO_LABEL;

              return (
                <tr
                  key={linha.tecnico_responsavel ?? "sem-tecnico"}
                  className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors"
                >
                  <td className="px-4 py-3 truncate max-w-0" title={nome}>
                    {nome}
                  </td>

                  <CelulasContagem linha={linha} />
                </tr>
              );
            })}

            {totais && (
              <tr className="border-gray-300 border-b last:border-b-0 bg-gray-50 font-semibold">
                <td className="px-4 py-3">Totais</td>

                <CelulasContagem linha={totais} />
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-500">
        Em aberto inclui as atrasadas, que ainda aguardam execução com a data prevista já passada. O tempo efetivo médio conta só as ordens de serviço concluídas.
      </p>
    </div>
  );
}
