import React from "react";
import { useForm } from "react-hook-form";

import { SITUACAO_RELATORIO_ORCAMENTO_LABEL } from "../../constants/relatorios";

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

const OPCOES_SITUACAO = Object.entries(SITUACAO_RELATORIO_ORCAMENTO_LABEL).map(
  ([valor, rotulo]) => ({ valor, rotulo }),
);

/*
 * Os filtros da aba, num formulário que nasce com os valores do endereço.
 * As regras das datas são da API, e as mensagens vêm do 400.
 */
export default function FiltrosRelatorio({
  aba,
  valoresIniciais,
  errosCampos,
  desabilitado,
  onAplicar,
  onLimpar,
}) {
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
