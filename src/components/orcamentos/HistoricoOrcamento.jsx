import React, { useEffect, useState } from "react";

import {
  buscarHistoricoOrcamento,
  listarReatribuicoesAvaliador,
} from "../../api/orcamentos";

import {
  STATUS_ORCAMENTO_LABEL,
  STATUS_ORCAMENTO_CLASSE,
  AVISO_REATIVACAO_LABEL,
  FORMA_ENVIO_LABEL,
  MOTIVO_REPROVACAO_LABEL,
  ACAO_HISTORICO_LABEL,
} from "../../constants/orcamentos";

import {
  formatarData,
  formatarDataHora,
  formatarValor,
} from "../../utils/formatacao";

import { obterMensagemErroOrcamento } from "../../utils/orcamentoAcoes";

function montarNomesAvaliadores(reatribuicoes) {
  const nomes = {};

  if (!Array.isArray(reatribuicoes)) {
    return nomes;
  }

  reatribuicoes.forEach((item) => {
    if (item.avaliador_anterior_nome) {
      nomes[item.avaliador_anterior] = item.avaliador_anterior_nome;
    }

    if (item.avaliador_novo_nome) {
      nomes[item.avaliador_novo] = item.avaliador_novo_nome;
    }
  });

  return nomes;
}

async function carregarHistorico(orcamentoId) {
  const registros = await buscarHistoricoOrcamento(orcamentoId);
  const lista = Array.isArray(registros) ? registros : [];

  const possuiReatribuicao = lista.some(
    (registro) => registro.acao === "REATRIBUICAO_AVALIADOR",
  );

  if (!possuiReatribuicao) {
    return { lista, nomes: {} };
  }

  /*
   * Os dados da reatribuição trazem só os ids dos avaliadores. Os nomes
   * vêm da listagem de reatribuições; se ela falhar, o histórico aparece
   * do mesmo jeito, com o número do colaborador no lugar do nome.
   */
  try {
    const reatribuicoes = await listarReatribuicoesAvaliador(orcamentoId);

    return { lista, nomes: montarNomesAvaliadores(reatribuicoes) };
  } catch (error) {
    console.error("Erro ao carregar os nomes dos avaliadores:", error);

    return { lista, nomes: {} };
  }
}

function obterNomeAvaliador(nomes, id) {
  if (id === null || id === undefined) {
    return "-";
  }

  return nomes[id] || `Colaborador nº ${id}`;
}

function SeloStatus({ status }) {
  const classe =
    STATUS_ORCAMENTO_CLASSE[status] ||
    "bg-gray-100 text-gray-700 border-gray-200";

  return (
    <span
      className={`inline-flex justify-center px-3 py-0.5 text-xs font-semibold rounded-lg border ${classe}`}
    >
      {STATUS_ORCAMENTO_LABEL[status] || status || "-"}
    </span>
  );
}

function Campo({ rotulo, classeValor = "", children }) {
  return (
    <div>
      <span className="block text-xs font-medium text-gray-500 uppercase mb-1">
        {rotulo}
      </span>

      <span className={`text-gray-900 font-medium ${classeValor}`}>
        {children}
      </span>
    </div>
  );
}

function AnteriorNovo({ anterior, novo }) {
  return (
    <>
      {anterior} → {novo}
    </>
  );
}

function DadosReativacao({ dados }) {
  const itensAtualizados = Array.isArray(dados.itens_atualizados)
    ? dados.itens_atualizados
    : [];

  const itensMantidos = Array.isArray(dados.itens_mantidos)
    ? dados.itens_mantidos
    : [];

  return (
    <div className="mt-4 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
        <Campo rotulo="Data da proposta">
          <AnteriorNovo
            anterior={formatarDataHora(dados.concluido_em_anterior)}
            novo={formatarDataHora(dados.concluido_em_novo)}
          />
        </Campo>

        <Campo rotulo="Validade">
          <AnteriorNovo
            anterior={formatarData(dados.data_validade_anterior)}
            novo={formatarData(dados.data_validade_nova)}
          />
        </Campo>

        <Campo rotulo="Valor total (R$)">
          <AnteriorNovo
            anterior={formatarValor(dados.valor_total_anterior)}
            novo={formatarValor(dados.valor_total_novo)}
          />
        </Campo>
      </div>

      {itensAtualizados.length > 0 && (
        <div>
          <span className="block text-sm font-medium text-gray-700 mb-2">
            Itens atualizados
          </span>

          <div className="overflow-x-auto w-full border border-gray-300 bg-white rounded-lg shadow-sm">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">
                    Serviço
                  </th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap text-center">
                    Preço anterior (R$)
                  </th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap text-center">
                    Preço novo (R$)
                  </th>
                </tr>
              </thead>

              <tbody>
                {itensAtualizados.map((item) => (
                  <tr
                    key={item.id}
                    className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-4 py-3">{item.nome_servico || "-"}</td>
                    <td className="px-4 py-3 text-center">
                      {formatarValor(item.preco_unitario_anterior)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {formatarValor(item.preco_unitario_novo)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {itensMantidos.length > 0 && (
        <div>
          <span className="block text-sm font-medium text-gray-700 mb-2">
            Itens que mantiveram o preço
          </span>

          <div className="overflow-x-auto w-full border border-gray-300 bg-white rounded-lg shadow-sm">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">
                    Serviço
                  </th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap text-center">
                    Preço mantido (R$)
                  </th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">
                    Aviso
                  </th>
                </tr>
              </thead>

              <tbody>
                {itensMantidos.map((item) => (
                  <tr
                    key={item.id}
                    className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-4 py-3">{item.nome_servico || "-"}</td>
                    <td className="px-4 py-3 text-center">
                      {formatarValor(item.preco_unitario)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-amber-700">
                        {AVISO_REATIVACAO_LABEL[item.aviso] || item.aviso}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function DadosRegistro({ registro, nomesAvaliadores }) {
  const dados = registro.dados || {};

  if (registro.acao === "ENVIO") {
    return (
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
        <Campo rotulo="Forma de envio">
          {FORMA_ENVIO_LABEL[dados.forma_envio] || dados.forma_envio || "-"}
        </Campo>

        {dados.email_envio && (
          <Campo rotulo="E-mail utilizado" classeValor="break-all">
            {dados.email_envio}
          </Campo>
        )}
      </div>
    );
  }

  if (registro.acao === "DECISAO") {
    if (!dados.motivo_reprovacao && !dados.descricao_motivo_reprovacao) {
      return null;
    }

    return (
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
        {dados.motivo_reprovacao && (
          <Campo rotulo="Motivo da reprovação">
            {MOTIVO_REPROVACAO_LABEL[dados.motivo_reprovacao] ||
              dados.motivo_reprovacao}
          </Campo>
        )}

        {dados.descricao_motivo_reprovacao && (
          <Campo rotulo="Descrição do motivo" classeValor="whitespace-pre-wrap">
            {dados.descricao_motivo_reprovacao}
          </Campo>
        )}
      </div>
    );
  }

  if (registro.acao === "REATRIBUICAO_AVALIADOR") {
    return (
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
        <Campo rotulo="Avaliador anterior">
          {obterNomeAvaliador(nomesAvaliadores, dados.avaliador_anterior)}
        </Campo>

        <Campo rotulo="Novo avaliador">
          {obterNomeAvaliador(nomesAvaliadores, dados.avaliador_novo)}
        </Campo>

        <Campo rotulo="Data da avaliação">
          <AnteriorNovo
            anterior={formatarData(dados.data_anterior)}
            novo={formatarData(dados.data_nova)}
          />
        </Campo>
      </div>
    );
  }

  const acaoComDadosDeReativacao =
    registro.acao === "REATIVACAO" ||
    registro.acao === "APROVACAO_APOS_REPROVACAO";

  if (!acaoComDadosDeReativacao) {
    return null;
  }

  /*
   * A aprovação de um reprovado ainda dentro da validade não grava
   * dados extras: nada mudou nos valores nem nas datas da proposta.
   */
  if (Object.keys(dados).length === 0) {
    return registro.acao === "APROVACAO_APOS_REPROVACAO" ? (
      <p className="mt-4 text-sm text-gray-700">
        Proposta dentro da validade: valores mantidos.
      </p>
    ) : null;
  }

  return <DadosReativacao dados={dados} />;
}

function RegistroHistorico({ registro, nomesAvaliadores }) {
  return (
    <li className="border border-gray-300 rounded-lg p-4 bg-gray-50">
      <div className="flex flex-col md:flex-row justify-between items-start gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-gray-800">
            {ACAO_HISTORICO_LABEL[registro.acao] || registro.acao}
          </span>

          {registro.status_anterior && (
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

      <DadosRegistro registro={registro} nomesAvaliadores={nomesAvaliadores} />

      {registro.motivo && (
        <div className="mt-4">
          <Campo rotulo="Motivo" classeValor="whitespace-pre-wrap">
            {registro.motivo}
          </Campo>
        </div>
      )}
    </li>
  );
}

export default function HistoricoOrcamento({ orcamento }) {
  const [historico, setHistorico] = useState(null);
  const [nomesAvaliadores, setNomesAvaliadores] = useState({});
  const [erroHistorico, setErroHistorico] = useState(null);

  /*
   * Busca de novo sempre que o detalhe é recarregado (um objeto novo de
   * orçamento), para incluir os registros das ações feitas na tela. O
   * estado só muda quando a resposta chega.
   */
  useEffect(() => {
    let ativo = true;

    carregarHistorico(orcamento.id)
      .then(({ lista, nomes }) => {
        if (ativo) {
          setHistorico(lista);
          setNomesAvaliadores(nomes);
          setErroHistorico(null);
        }
      })
      .catch((error) => {
        console.error("Erro ao carregar o histórico:", error);

        if (ativo) {
          setErroHistorico(obterMensagemErroOrcamento(error, ""));
        }
      });

    return () => {
      ativo = false;
    };
  }, [orcamento]);

  if (erroHistorico !== null) {
    return (
      <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
        <p className="text-sm font-bold text-red-800">
          Não foi possível carregar o histórico.
        </p>

        {erroHistorico && (
          <p className="mt-1 text-sm text-red-700">{erroHistorico}</p>
        )}
      </div>
    );
  }

  if (historico === null) {
    return (
      <p className="text-gray-500 text-sm font-bold">Carregando histórico...</p>
    );
  }

  if (historico.length === 0) {
    return (
      <p className="text-sm text-gray-500 italic">Sem histórico registrado.</p>
    );
  }

  return (
    <ol className="space-y-4">
      {historico.map((registro) => (
        <RegistroHistorico
          key={registro.id}
          registro={registro}
          nomesAvaliadores={nomesAvaliadores}
        />
      ))}
    </ol>
  );
}
