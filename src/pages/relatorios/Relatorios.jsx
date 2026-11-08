import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  buscarRelatorioOrcamentos,
  buscarRelatorioOrdensServico,
  buscarRelatorioServicos,
} from "../../api/relatorios";
import CaixaMensagem from "../../components/comum/CaixaMensagem";
import BotoesPdfRelatorio from "../../components/relatorios/BotoesPdfRelatorio";
import FiltrosRelatorio from "../../components/relatorios/FiltrosRelatorio";
import RelatorioOrcamentosAnalitico from "../../components/relatorios/RelatorioOrcamentosAnalitico";
import RelatorioOrcamentosSintetico from "../../components/relatorios/RelatorioOrcamentosSintetico";
import RelatorioOrdensServicoAnalitico from "../../components/relatorios/RelatorioOrdensServicoAnalitico";
import RelatorioOrdensServicoSintetico from "../../components/relatorios/RelatorioOrdensServicoSintetico";
import RelatorioServicosAnalitico from "../../components/relatorios/RelatorioServicosAnalitico";
import RelatorioServicosSintetico from "../../components/relatorios/RelatorioServicosSintetico";
import SeletorModoRelatorio from "../../components/relatorios/SeletorModoRelatorio";
import { ABAS_RELATORIO } from "../../constants/relatorios";
import { formatarData } from "../../utils/formatacao";
import {
  lerAbaRelatorio,
  montarConsultaRelatorio,
  obterErrosCamposRelatorio,
  obterMensagemErroRelatorio,
} from "../../utils/relatorios";

/*
 * A busca de cada aba, pelo valor dela.
 */
const BUSCA_POR_ABA = {
  orcamentos: buscarRelatorioOrcamentos,
  "ordens-servico": buscarRelatorioOrdensServico,
  servicos: buscarRelatorioServicos,
};

function classeAba(ativa) {
  return `py-3 text-sm font-semibold border-b-2 -mb-px transition-colors ${
    ativa
      ? "border-blue-500 text-blue-600"
      : "border-transparent text-gray-500 hover:text-gray-800"
  }`;
}

/*
 * O relatório da aba no modo da resposta.
 */
function ResultadoRelatorio({ aba, dados }) {
  const analitico = dados.modo === "ANALITICO";

  if (aba === "orcamentos") {
    return analitico ? (
      <RelatorioOrcamentosAnalitico dados={dados} />
    ) : (
      <RelatorioOrcamentosSintetico dados={dados} />
    );
  }

  if (aba === "ordens-servico") {
    return analitico ? (
      <RelatorioOrdensServicoAnalitico dados={dados} />
    ) : (
      <RelatorioOrdensServicoSintetico dados={dados} />
    );
  }

  if (aba === "servicos") {
    return analitico ? (
      <RelatorioServicosAnalitico dados={dados} />
    ) : (
      <RelatorioServicosSintetico dados={dados} />
    );
  }

  return null;
}

/*
 * Os relatórios gerenciais. A aba, o modo e os filtros ficam no endereço da
 * página, para o voltar do navegador reabrir o mesmo relatório. As trocas
 * substituem o endereço atual, sem criar entradas no histórico.
 */
export default function Relatorios() {
  const [searchParams, setSearchParams] = useSearchParams();

  const aba = lerAbaRelatorio(searchParams);
  const abaAtual = ABAS_RELATORIO.find((item) => item.valor === aba);
  const consulta = montarConsultaRelatorio(searchParams, aba);
  const modo = searchParams.get("modo") || "SINTETICO";

  /*
   * O resultado guarda a chave do que foi buscado. A versão, que o Aplicar e
   * o Limpar aumentam, busca de novo mesmo sem mudança no endereço.
   */
  const [resultado, setResultado] = useState(null);
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    let ativo = true;
    const buscar = BUSCA_POR_ABA[aba];

    buscar(Object.fromEntries(new URLSearchParams(consulta)))
      .then((dados) => {
        if (ativo) {
          setResultado({ aba, consulta, versao, dados, erro: null });
        }
      })
      .catch((error) => {
        console.error("Erro ao gerar o relatório:", error);

        if (ativo) {
          setResultado({ aba, consulta, versao, dados: null, erro: error });
        }
      });

    return () => {
      ativo = false;
    };
  }, [aba, consulta, versao]);

  const carregando =
    !resultado ||
    resultado.aba !== aba ||
    resultado.consulta !== consulta ||
    resultado.versao !== versao;

  const erro = carregando ? null : resultado.erro;
  const dadosNaTela = carregando ? null : resultado.dados;
  const errosCampos = obterErrosCamposRelatorio(erro);

  const caixaErro = erro && (
    <CaixaMensagem titulo="Não foi possível gerar o relatório.">
      {obterMensagemErroRelatorio(erro, "", { status: abaAtual.rotuloStatus })}
    </CaixaMensagem>
  );

  if (erro?.response?.status === 403) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold mb-2">Relatórios</h1>

        {caixaErro}
      </div>
    );
  }

  const valoresIniciais = Object.fromEntries(
    ["data_inicio", "data_fim", ...abaAtual.campos].map((campo) => [
      campo,
      searchParams.get(campo) || "",
    ]),
  );

  function aplicar(valores) {
    const parametros = { aba, modo };

    Object.entries(valores).forEach(([campo, valor]) => {
      if (valor) {
        parametros[campo] = valor;
      }
    });

    setSearchParams(parametros, { replace: true });
    setVersao((atual) => atual + 1);
  }

  function limpar() {
    setSearchParams({ aba, modo }, { replace: true });
    setVersao((atual) => atual + 1);
  }

  /*
   * Ao trocar de aba, ficam o período e o modo. O filtro próprio da aba sai.
   */
  function trocarAba(novaAba) {
    const parametros = { aba: novaAba, modo };

    ["data_inicio", "data_fim"].forEach((campo) => {
      const valor = searchParams.get(campo);

      if (valor) {
        parametros[campo] = valor;
      }
    });

    setSearchParams(parametros, { replace: true });
  }

  function trocarModo(novoModo) {
    const parametros = new URLSearchParams(searchParams);

    parametros.set("modo", novoModo);
    setSearchParams(parametros, { replace: true });
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold mb-2">Relatórios</h1>

      <div className="flex gap-6 border-b border-gray-300">
        {ABAS_RELATORIO.map((item) => (
          <button
            key={item.valor}
            type="button"
            onClick={() => trocarAba(item.valor)}
            className={classeAba(item.valor === aba)}
          >
            {item.rotulo}
          </button>
        ))}
      </div>

      <div>
        <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
          {abaAtual.titulo}
        </h2>

        <p className="text-sm text-gray-600">{abaAtual.descricao}</p>
      </div>

      <FiltrosRelatorio
        key={aba}
        aba={aba}
        valoresIniciais={valoresIniciais}
        errosCampos={errosCampos}
        desabilitado={carregando}
        onAplicar={aplicar}
        onLimpar={limpar}
      />

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SeletorModoRelatorio
            modo={modo}
            onTrocar={trocarModo}
            desabilitado={carregando}
          />

          {dadosNaTela && (
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm text-gray-600">
                Período: {formatarData(dadosNaTela.periodo?.data_inicio)} a{" "}
                {formatarData(dadosNaTela.periodo?.data_fim)}
              </p>

              <BotoesPdfRelatorio
                aba={aba}
                consulta={resultado.consulta}
                dados={dadosNaTela}
              />
            </div>
          )}
        </div>

        {errosCampos.modo && (
          <p className="text-red-500 text-xs mt-1">{errosCampos.modo}</p>
        )}
      </div>

      {carregando && (
        <p className="flex items-center justify-center mt-8 text-gray-500 text-sm font-bold">
          Carregando o relatório...
        </p>
      )}

      {caixaErro}

      {dadosNaTela && <ResultadoRelatorio aba={aba} dados={dadosNaTela} />}
    </div>
  );
}
