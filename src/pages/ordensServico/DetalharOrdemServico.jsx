import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  buscarHistoricoOrdemServico,
  buscarOrdemServico,
} from "../../api/ordensServico";
import CabecalhoOrdemServico from "../../components/ordensServico/CabecalhoOrdemServico";
import SecaoDadosOrdemServico from "../../components/ordensServico/SecaoDadosOrdemServico";
import SecaoDefinicaoOrdemServico from "../../components/ordensServico/SecaoDefinicaoOrdemServico";
import SecaoExecucaoOrdemServico from "../../components/ordensServico/SecaoExecucaoOrdemServico";
import SecaoConclusaoOrdemServico from "../../components/ordensServico/SecaoConclusaoOrdemServico";
import SecaoCancelamentoOrdemServico from "../../components/ordensServico/SecaoCancelamentoOrdemServico";
import HistoricoOrdemServico from "../../components/ordensServico/HistoricoOrdemServico";
import IconeAcaoOrdemServico from "../../components/ordensServico/IconeAcaoOrdemServico";
import { obterMensagemErroOrdemServico } from "../../utils/ordemServicoAcoes";

const MENSAGEM_ERRO_CARREGAMENTO =
  "Não foi possível carregar os dados da ordem de serviço.";

/*
 * Busca o detalhe e o histórico juntos. Sem o detalhe, a tela não abre;
 * sem o histórico, ela abre e avisa na linha do tempo e na aba Histórico.
 */
async function carregarOrdemServico(id) {
  const [detalhe, historico] = await Promise.allSettled([
    buscarOrdemServico(id),
    buscarHistoricoOrdemServico(id),
  ]);

  if (detalhe.status === "rejected") {
    throw detalhe.reason;
  }

  if (historico.status === "rejected") {
    console.error("Erro ao carregar o histórico:", historico.reason);

    return {
      ordemServico: detalhe.value,
      historico: null,
      erroHistorico: obterMensagemErroOrdemServico(historico.reason, ""),
    };
  }

  return {
    ordemServico: detalhe.value,
    historico: Array.isArray(historico.value) ? historico.value : [],
    erroHistorico: null,
  };
}

function classeAba(ativa) {
  return `py-3 text-sm font-semibold border-b-2 -mb-px transition-colors ${
    ativa
      ? "border-blue-500 text-blue-600"
      : "border-transparent text-gray-500 hover:text-gray-800"
  }`;
}

export default function DetalharOrdemServico() {
  const { id } = useParams();

  /*
   * O resultado guarda o id buscado. Ao trocar de ordem de serviço pelo
   * endereço, a tela mostra "Carregando" em vez dos dados da anterior.
   */
  const [resultado, setResultado] = useState(null);
  const [abaAtiva, setAbaAtiva] = useState("DETALHES");

  useEffect(() => {
    let ativo = true;

    carregarOrdemServico(id)
      .then((dados) => {
        if (ativo) {
          setResultado({ id, ...dados, erroCarregamento: null });
        }
      })
      .catch((error) => {
        console.error("Erro ao buscar a ordem de serviço:", error);

        if (ativo) {
          setResultado({ id, erroCarregamento: MENSAGEM_ERRO_CARREGAMENTO });
        }
      });

    return () => {
      ativo = false;
    };
  }, [id]);

  const atual = resultado?.id === id ? resultado : null;

  if (!atual) {
    return (
      <div className="max-w-4xl mx-auto p-8 bg-gray-50 border border-gray-300 shadow-xl rounded-lg mt-6 text-center">
        <p className="text-gray-500 text-sm font-bold">
          Carregando ordem de serviço...
        </p>
      </div>
    );
  }

  if (atual.erroCarregamento || !atual.ordemServico) {
    return (
      <div className="max-w-4xl mx-auto p-4 bg-gray-50 border border-gray-300 shadow-xl rounded-lg mt-6">
        <div className="flex gap-3">
          <Link
            to="/ordens-servico"
            title="Voltar à lista"
            aria-label="Voltar à lista"
            className="inline-flex p-2 mt-2 text-gray-500 bg-gray-100 hover:text-gray-800 hover:bg-gray-200 rounded-full transition-colors focus:bg-gray-200 justify-center items-center"
          >
            <IconeAcaoOrdemServico acao="VOLTAR" className="size-5" />
          </Link>
        </div>

        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md shadow-sm mt-2 mb-6">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="size-6 text-red-600 mt-0.5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
                />
              </svg>
            </div>

            <div className="ml-3">
              <p className="mt-1 text-sm font-bold text-red-800">
                {atual.erroCarregamento || "Ordem de serviço não encontrada."}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const { ordemServico, historico, erroHistorico } = atual;
  const iniciada = Boolean(ordemServico.iniciado_em);

  return (
    <div className="max-w-4xl mx-auto bg-white border border-gray-300 shadow-xl rounded-lg mt-6 overflow-hidden">
      <CabecalhoOrdemServico ordemServico={ordemServico} />

      {/* Abas */}
      <div className="flex gap-6 px-6 border-b border-gray-300">
        <button
          type="button"
          onClick={() => setAbaAtiva("DETALHES")}
          className={classeAba(abaAtiva === "DETALHES")}
        >
          Detalhes
        </button>

        <button
          type="button"
          onClick={() => setAbaAtiva("HISTORICO")}
          className={classeAba(abaAtiva === "HISTORICO")}
        >
          Histórico
        </button>
      </div>

      <div className={abaAtiva === "DETALHES" ? "p-6 space-y-8" : "hidden"}>
        <SecaoDadosOrdemServico ordemServico={ordemServico} />

        {ordemServico.definido_em && (
          <SecaoDefinicaoOrdemServico ordemServico={ordemServico} />
        )}

        {iniciada && (
          <SecaoExecucaoOrdemServico
            ordemServico={ordemServico}
            historico={historico}
            erroHistorico={erroHistorico}
          />
        )}

        {iniciada && (
          <SecaoConclusaoOrdemServico
            key={ordemServico.id}
            ordemServicoId={ordemServico.id}
          />
        )}

        {ordemServico.status === "CANCELADA" && (
          <SecaoCancelamentoOrdemServico ordemServico={ordemServico} />
        )}
      </div>

      {abaAtiva === "HISTORICO" && (
        <div className="p-6">
          <HistoricoOrdemServico
            historico={historico}
            erroHistorico={erroHistorico}
          />
        </div>
      )}
    </div>
  );
}
