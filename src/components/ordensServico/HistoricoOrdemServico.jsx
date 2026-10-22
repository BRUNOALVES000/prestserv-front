import React from "react";

import Campo from "../comum/Campo";
import Selo from "../comum/Selo";
import CaixaMensagem from "../comum/CaixaMensagem";
import {
  ACAO_HISTORICO_ORDEM_SERVICO_LABEL,
  MOTIVO_PAUSA_LABEL,
  PRIORIDADE_ORDEM_SERVICO_LABEL,
  SELO_PAUSA_EXCECAO_CLASSE,
  STATUS_ORDEM_SERVICO_CLASSE,
  STATUS_ORDEM_SERVICO_LABEL,
} from "../../constants/ordensServico";
import { formatarData, formatarDataHora } from "../../utils/formatacao";

function formatarPrioridade(prioridade) {
  return PRIORIDADE_ORDEM_SERVICO_LABEL[prioridade] || prioridade || "-";
}

function anteriorNovo(anterior, novo) {
  return `${anterior} → ${novo}`;
}

function SeloStatus({ status }) {
  return (
    <Selo classe={STATUS_ORDEM_SERVICO_CLASSE[status]}>
      {STATUS_ORDEM_SERVICO_LABEL[status] || status || "-"}
    </Selo>
  );
}

/*
 * Na redefinição, os dados trazem sempre o valor anterior e o novo de
 * cada campo, mesmo sem mudança. Aparecem só os que mudaram.
 */
function DadosRedefinicao({ dados }) {
  const tecnicoMudou = dados.tecnico_anterior !== dados.tecnico_novo;
  const dataMudou = dados.data_prevista_anterior !== dados.data_prevista_nova;
  const prioridadeMudou = dados.prioridade_anterior !== dados.prioridade_nova;
  const observacoesMudaram =
    dados.observacoes_anteriores !== dados.observacoes_novas;

  return (
    <>
      {(tecnicoMudou || dataMudou || prioridadeMudou) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
          {tecnicoMudou && (
            <Campo rotulo="Técnico responsável">
              {anteriorNovo(
                dados.tecnico_anterior_nome || "-",
                dados.tecnico_novo_nome || "-",
              )}
            </Campo>
          )}

          {dataMudou && (
            <Campo rotulo="Data prevista">
              {anteriorNovo(
                formatarData(dados.data_prevista_anterior),
                formatarData(dados.data_prevista_nova),
              )}
            </Campo>
          )}

          {prioridadeMudou && (
            <Campo rotulo="Prioridade">
              {anteriorNovo(
                formatarPrioridade(dados.prioridade_anterior),
                formatarPrioridade(dados.prioridade_nova),
              )}
            </Campo>
          )}
        </div>
      )}

      {observacoesMudaram && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
          <Campo
            rotulo="Observações anteriores"
            classeValor="whitespace-pre-wrap"
          >
            {dados.observacoes_anteriores || "-"}
          </Campo>

          <Campo rotulo="Observações novas" classeValor="whitespace-pre-wrap">
            {dados.observacoes_novas || "-"}
          </Campo>
        </div>
      )}
    </>
  );
}

/*
 * Detalhes de um registro do histórico, conforme a ação. Servem à aba
 * Histórico e à linha do tempo da execução.
 */
export function DadosRegistroOrdemServico({ registro }) {
  const dados = registro.dados || {};
  let conteudo = null;

  if (registro.acao === "DEFINICAO") {
    conteudo = (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
        <Campo rotulo="Técnico responsável">
          {dados.tecnico_nome || "-"}
        </Campo>

        <Campo rotulo="Data prevista">
          {formatarData(dados.data_prevista)}
        </Campo>

        <Campo rotulo="Prioridade">
          {formatarPrioridade(dados.prioridade)}
        </Campo>
      </div>
    );
  }

  if (registro.acao === "REDEFINICAO") {
    conteudo = <DadosRedefinicao dados={dados} />;
  }

  if (registro.acao === "PAUSA") {
    conteudo = (
      <>
        {dados.pausa_gestor_nao_responsavel && (
          <div>
            <Selo classe={SELO_PAUSA_EXCECAO_CLASSE}>Pausa de exceção</Selo>
          </div>
        )}

        <Campo rotulo="Motivo da pausa">
          {MOTIVO_PAUSA_LABEL[registro.motivo_pausa] ||
            registro.motivo_pausa ||
            "-"}
        </Campo>
      </>
    );
  }

  /*
   * A descrição é o motivo da redefinição e do cancelamento; na pausa,
   * ela completa o motivo escolhido.
   */
  const rotuloDescricao = registro.acao === "PAUSA" ? "Descrição" : "Motivo";

  if (!conteudo && !registro.descricao) {
    return null;
  }

  return (
    <div className="mt-4 space-y-4">
      {conteudo}

      {registro.descricao && (
        <Campo rotulo={rotuloDescricao} classeValor="whitespace-pre-wrap">
          {registro.descricao}
        </Campo>
      )}
    </div>
  );
}

function RegistroHistorico({ registro }) {
  const mudouStatus =
    Boolean(registro.status_anterior) &&
    registro.status_anterior !== registro.status_novo;

  return (
    <li className="border border-gray-300 rounded-lg p-4 bg-gray-50">
      <div className="flex flex-col md:flex-row justify-between items-start gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-gray-800">
            {ACAO_HISTORICO_ORDEM_SERVICO_LABEL[registro.acao] || registro.acao}
          </span>

          {mudouStatus && (
            <>
              <SeloStatus status={registro.status_anterior} />
              <span className="text-sm text-gray-500">→</span>
            </>
          )}

          <SeloStatus status={registro.status_novo} />
        </div>

        <span className="text-sm text-gray-500">
          {registro.usuario_nome || "-"} ·{" "}
          {formatarDataHora(registro.registrado_em)}
        </span>
      </div>

      <DadosRegistroOrdemServico registro={registro} />
    </li>
  );
}

/*
 * A página busca o histórico junto com o detalhe e o repassa à aba e à
 * linha do tempo da execução. Por isso esta aba não faz a própria busca.
 */
export default function HistoricoOrdemServico({ historico, erroHistorico }) {
  if (erroHistorico != null) {
    return (
      <CaixaMensagem titulo="Não foi possível carregar o histórico.">
        {erroHistorico}
      </CaixaMensagem>
    );
  }

  if (!Array.isArray(historico) || historico.length === 0) {
    return (
      <p className="text-sm text-gray-500 italic">Sem histórico registrado.</p>
    );
  }

  return (
    <ol className="space-y-4">
      {historico.map((registro) => (
        <RegistroHistorico key={registro.id} registro={registro} />
      ))}
    </ol>
  );
}
