import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import CaixaMensagem from "../comum/CaixaMensagem";
import { listarColaboradores } from "../../api/colaboradores";
import { listarServicos } from "../../api/servicos";
import { CARGO_COLABORADOR_LABEL } from "../../constants/colaboradores";
import { STATUS_ORDEM_SERVICO_LABEL } from "../../constants/ordensServico";
import { SITUACAO_RELATORIO_ORCAMENTO_LABEL } from "../../constants/relatorios";
import { obterMensagemErro } from "../../utils/mensagensErro";

const CLASSE_CAMPO =
  "w-full border border-gray-300 rounded px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed";

const CLASSE_ROTULO = "block text-sm font-medium text-gray-700 mb-1";

const CLASSE_BOTAO_PRINCIPAL =
  "px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium outline-none focus:bg-blue-700 focus:ring-2 focus:ring-blue-500";

const CLASSE_BOTAO_SECUNDARIO =
  "px-4 py-2 border border-gray-300 bg-gray-200 text-gray-600 rounded hover:bg-gray-300 transition-colors text-sm font-medium outline-none focus:bg-gray-300 focus:ring-2 focus:ring-gray-200 disabled:opacity-50 disabled:cursor-not-allowed";

function MensagemErroCampo({ mensagem }) {
  return mensagem ? <p className="text-red-500 text-xs mt-1">{mensagem}</p> : null;
}

/*
 * Um filtro de lista, com a opção de todos no começo.
 */
function CampoSelecao({ nome, rotulo, textoTodos, opcoes, register, erro }) {
  return (
    <div>
      <label htmlFor={`filtro-${nome}`} className={CLASSE_ROTULO}>
        {rotulo}
      </label>

      <select id={`filtro-${nome}`} className={CLASSE_CAMPO} {...register(nome)}>
        <option value="">{textoTodos}</option>

        {opcoes.map((opcao) => (
          <option key={opcao.valor} value={opcao.valor}>
            {opcao.rotulo}
          </option>
        ))}
      </select>

      <MensagemErroCampo mensagem={erro} />
    </div>
  );
}

function CampoData({ nome, rotulo, register, erro }) {
  return (
    <div>
      <label htmlFor={`filtro-${nome}`} className={CLASSE_ROTULO}>
        {rotulo}
      </label>

      <input
        id={`filtro-${nome}`}
        type="date"
        className={CLASSE_CAMPO}
        {...register(nome)}
      />

      <MensagemErroCampo mensagem={erro} />
    </div>
  );
}

function montarOpcoes(rotulos) {
  return Object.entries(rotulos).map(([valor, rotulo]) => ({ valor, rotulo }));
}

const OPCOES_SITUACAO = montarOpcoes(SITUACAO_RELATORIO_ORCAMENTO_LABEL);

const OPCOES_STATUS_ORDEM_SERVICO = montarOpcoes(STATUS_ORDEM_SERVICO_LABEL);

function rotuloInativo(registro, rotulo) {
  return registro.ativo === false ? `${rotulo} (inativo)` : rotulo;
}

/*
 * Os técnicos do filtro: os colaboradores que podem ser técnicos
 * responsáveis, inclusive os inativos, em ordem de nome.
 */
function montarOpcoesTecnicos(colaboradores) {
  return colaboradores
    .filter((colaborador) => ["TECNICO", "GESTOR"].includes(colaborador.cargo))
    .sort((a, b) => String(a.nome).localeCompare(String(b.nome), "pt-BR"))
    .map((colaborador) => {
      const cargo =
        CARGO_COLABORADOR_LABEL[colaborador.cargo] || colaborador.cargo;

      return {
        valor: String(colaborador.id),
        rotulo: rotuloInativo(colaborador, `${colaborador.nome} (${cargo})`),
      };
    });
}

/*
 * Os serviços do filtro, todos, inclusive os inativos, na ordem da API.
 */
function montarOpcoesServicos(servicos) {
  return servicos.map((servico) => ({
    valor: String(servico.id),
    rotulo: rotuloInativo(servico, servico.nome),
  }));
}

/*
 * As abas com uma lista própria no filtro: a busca, a montagem das opções
 * e o título do erro.
 */
const LISTA_POR_ABA = {
  "ordens-servico": {
    buscar: listarColaboradores,
    montar: montarOpcoesTecnicos,
    tituloErro: "Não foi possível carregar os técnicos.",
  },
  servicos: {
    buscar: listarServicos,
    montar: montarOpcoesServicos,
    tituloErro: "Não foi possível carregar os serviços.",
  },
};

/*
 * O formulário dos filtros, que nasce com os valores do endereço. As regras
 * das datas são da API, e as mensagens vêm do 400.
 */
function FormularioFiltros({
  aba,
  valoresIniciais,
  errosCampos,
  desabilitado,
  onAplicar,
  onLimpar,
  lista,
}) {
  const opcoesLista = lista?.opcoes || [];

  const erroLista = lista?.erro && (
    <CaixaMensagem titulo={lista.tituloErro} className="mt-2">
      {obterMensagemErro(lista.erro, "")}
    </CaixaMensagem>
  );

  const { register, handleSubmit, reset } = useForm({
    defaultValues: valoresIniciais,
  });

  function limpar() {
    reset(
      Object.fromEntries(Object.keys(valoresIniciais).map((campo) => [campo, ""])),
    );
    onLimpar();
  }

  return (
    <form
      className="border border-gray-300 bg-white rounded-lg shadow-sm p-4"
      noValidate
      onSubmit={handleSubmit(onAplicar)}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <CampoData
          nome="data_inicio"
          rotulo="Data inicial"
          register={register}
          erro={errosCampos.data_inicio}
        />

        <CampoData
          nome="data_fim"
          rotulo="Data final"
          register={register}
          erro={errosCampos.data_fim}
        />

        {aba === "orcamentos" && (
          <CampoSelecao
            nome="status"
            rotulo="Situação"
            textoTodos="Todas"
            opcoes={OPCOES_SITUACAO}
            register={register}
            erro={errosCampos.status}
          />
        )}

        {aba === "ordens-servico" && (
          <>
            <div>
              <CampoSelecao
                nome="tecnico"
                rotulo="Técnico"
                textoTodos="Todos"
                opcoes={opcoesLista}
                register={register}
                erro={errosCampos.tecnico}
              />

              {erroLista}
            </div>

            <CampoSelecao
              nome="status"
              rotulo="Status"
              textoTodos="Todos"
              opcoes={OPCOES_STATUS_ORDEM_SERVICO}
              register={register}
              erro={errosCampos.status}
            />
          </>
        )}

        {aba === "servicos" && (
          <div>
            <CampoSelecao
              nome="servico"
              rotulo="Serviço"
              textoTodos="Todos"
              opcoes={opcoesLista}
              register={register}
              erro={errosCampos.servico}
            />

            {erroLista}
          </div>
        )}
      </div>

      <p className="mt-2 text-xs text-gray-500">Sem as datas, vale o mês atual.</p>

      <div className="flex justify-end gap-2 mt-4">
        <button
          type="button"
          onClick={limpar}
          disabled={desabilitado}
          className={CLASSE_BOTAO_SECUNDARIO}
        >
          Limpar
        </button>

        <button
          type="submit"
          disabled={desabilitado}
          className={CLASSE_BOTAO_PRINCIPAL}
        >
          Aplicar
        </button>
      </div>
    </form>
  );
}

/*
 * Os filtros da aba. Na aba com lista própria, o formulário só é montado
 * depois da resposta, para a lista já nascer com a opção do endereço. Na
 * falha, o campo fica só com a opção de todos.
 */
export default function FiltrosRelatorio(props) {
  const fonte = LISTA_POR_ABA[props.aba];
  const [lista, setLista] = useState(null);

  useEffect(() => {
    if (!fonte) {
      return undefined;
    }

    let ativo = true;

    fonte
      .buscar()
      .then((registros) => {
        if (ativo) {
          setLista({
            opcoes: fonte.montar(Array.isArray(registros) ? registros : []),
            erro: null,
            tituloErro: fonte.tituloErro,
          });
        }
      })
      .catch((error) => {
        console.error("Erro ao carregar as opções do filtro:", error);

        if (ativo) {
          setLista({ opcoes: [], erro: error, tituloErro: fonte.tituloErro });
        }
      });

    return () => {
      ativo = false;
    };
  }, [fonte]);

  if (fonte && !lista) {
    return <p className="text-sm text-gray-500">Carregando os filtros...</p>;
  }

  return <FormularioFiltros {...props} lista={lista} />;
}
