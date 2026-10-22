import React from "react";

import Campo from "../comum/Campo";
import CaixaMensagem from "../comum/CaixaMensagem";
import { DadosRegistroOrdemServico } from "./HistoricoOrdemServico";
import { ACAO_HISTORICO_ORDEM_SERVICO_LABEL } from "../../constants/ordensServico";
import { formatarDataHora, formatarDuracao } from "../../utils/formatacao";

const ACOES_DA_EXECUCAO = [
  "INICIO",
  "PAUSA",
  "RETOMADA",
  "REDEFINICAO",
  "CONCLUSAO",
  "CANCELAMENTO",
];

/*
 * A linha do tempo começa no primeiro início. Os registros anteriores, da
 * criação e da definição, ficam só na aba Histórico.
 */
function montarLinhaDoTempo(historico) {
  if (!Array.isArray(historico)) {
    return [];
  }

  const primeiroInicio = historico.findIndex(
    (registro) => registro.acao === "INICIO",
  );

  if (primeiroInicio === -1) {
    return [];
  }

  return historico
    .slice(primeiroInicio)
    .filter((registro) => ACOES_DA_EXECUCAO.includes(registro.acao));
}

export default function SecaoExecucaoOrdemServico({
  ordemServico,
  historico,
  erroHistorico,
}) {
  const linhaDoTempo = montarLinhaDoTempo(historico);

  /*
   * Em execução, a API conta o tempo até o momento da leitura, e o valor
   * só muda quando o detalhe é carregado de novo.
   */
  const rotuloTempo =
    ordemServico.status === "EM_EXECUCAO"
      ? "Tempo efetivo (até a última atualização)"
      : "Tempo efetivo";

  return (
    <section>
      <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
        Execução
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
        <Campo rotulo="Iniciada em">
          {formatarDataHora(ordemServico.iniciado_em)}
        </Campo>

        {ordemServico.concluido_em && (
          <Campo rotulo="Concluída em">
            {formatarDataHora(ordemServico.concluido_em)}
          </Campo>
        )}

        <Campo rotulo={rotuloTempo}>
          {formatarDuracao(ordemServico.tempo_efetivo_segundos)}
        </Campo>
      </div>

      <div className="mt-5">
        <span className="block text-xs font-medium text-gray-500 uppercase mb-2">
          Linha do tempo
        </span>

        {erroHistorico != null ? (
          <CaixaMensagem titulo="Não foi possível carregar a linha do tempo." />
        ) : linhaDoTempo.length === 0 ? (
          <p className="text-sm text-gray-500 italic">Sem registros.</p>
        ) : (
          <ol className="space-y-4">
            {linhaDoTempo.map((registro) => (
              <li key={registro.id} className="border-l-2 border-gray-300 pl-3">
                <p className="text-sm font-semibold text-gray-800">
                  {ACAO_HISTORICO_ORDEM_SERVICO_LABEL[registro.acao] ||
                    registro.acao}
                </p>

                <p className="text-sm text-gray-500">
                  {registro.usuario_nome || "-"} ·{" "}
                  {formatarDataHora(registro.registrado_em)}
                </p>

                <DadosRegistroOrdemServico registro={registro} />
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
