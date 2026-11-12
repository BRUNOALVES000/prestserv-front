import React, { useState } from "react";
import { Link } from "react-router-dom";

import Campo from "../comum/Campo";
import ModalItemOrdemServico from "./ModalItemOrdemServico";
import { TIPO_PRECO_SERVICO_LABEL } from "../../constants/servicos";
import { UNIDADE_MEDIDA_ITEM_LABEL } from "../../constants/orcamentos";
import {
  formatarDataHora,
  formatarEnderecoExecucao,
  formatarQuantidade,
  formatarTelefone,
} from "../../utils/formatacao";

const ICONE_VER_DETALHES = (
  <svg
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    className="size-6"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"
    />

    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
    />
  </svg>
);

/*
 * Itens do orçamento de origem, na mesma tabela do detalhe do orçamento,
 * sem preços: a ordem de serviço não os recebe da API. A tabela rola na
 * horizontal nas telas estreitas.
 */
function TabelaItensOrdemServico({ itens, onVerDetalhes }) {
  return (
    <div className="overflow-x-auto w-full border border-gray-300 bg-white rounded-lg shadow-sm">
      <table className="w-full text-sm text-left border-collapse table-fixed min-w-[760px]">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="px-4 py-3 font-semibold whitespace-nowrap">
              Serviço
            </th>

            <th className="px-4 py-3 font-semibold whitespace-nowrap w-28">
              Tipo
            </th>

            <th className="px-4 py-3 font-semibold whitespace-nowrap w-40">
              Unidade
            </th>

            <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-28">
              Quantidade
            </th>

            <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-20">
              Ações
            </th>
          </tr>
        </thead>

        <tbody>
          {itens.map((item) => (
            <tr
              key={item.id}
              className="border-gray-300 border-b last:border-b-0 hover:bg-gray-50 transition-colors"
            >
              <td
                className="px-4 py-3 truncate max-w-0"
                title={item.nome_servico || ""}
              >
                {item.nome_servico || "-"}
              </td>

              <td className="px-4 py-3 truncate max-w-0">
                {TIPO_PRECO_SERVICO_LABEL[item.tipo_preco] ||
                  item.tipo_preco ||
                  "-"}
              </td>

              <td className="px-4 py-3 truncate max-w-0">
                {UNIDADE_MEDIDA_ITEM_LABEL[item.unidade_medida] ||
                  item.unidade_medida ||
                  "-"}
              </td>

              <td className="px-4 py-3 text-center truncate max-w-0">
                {formatarQuantidade(item.quantidade)}
              </td>

              <td className="px-4 py-3">
                <div className="flex items-center justify-center">
                  <button
                    type="button"
                    title="Ver detalhes do item"
                    onClick={() => onVerDetalhes(item)}
                    className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-full transition-colors focus:bg-blue-100 focus:outline-none flex justify-center items-center"
                  >
                    {ICONE_VER_DETALHES}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/*
 * Dados da OS e do orçamento de origem. O número do orçamento só vira link
 * para quem pode abri-lo; os demais receberiam 404 da API.
 */
export default function SecaoDadosOrdemServico({
  ordemServico,
  podeAbrirOrcamento,
}) {
  const itens = Array.isArray(ordemServico.itens) ? ordemServico.itens : [];
  const [itemSelecionado, setItemSelecionado] = useState(null);

  return (
    <>
      <section>
        <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
          Dados da ordem de serviço
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
          <Campo rotulo="Orçamento de origem">
            {podeAbrirOrcamento ? (
              <Link
                to={`/orcamentos/${ordemServico.orcamento}`}
                className="text-blue-600 hover:text-blue-800 transition-colors"
              >
                Nº {ordemServico.orcamento}
              </Link>
            ) : (
              <>Nº {ordemServico.orcamento}</>
            )}
          </Campo>

          <Campo rotulo="Criada em">
            {formatarDataHora(ordemServico.criado_em)}
          </Campo>

          <Campo rotulo="Cliente">{ordemServico.cliente_nome || "-"}</Campo>

          <Campo rotulo="Telefone">
            {ordemServico.cliente_telefone ? (
              <a
                href={`tel:${ordemServico.cliente_telefone}`}
                className="text-blue-600 hover:text-blue-800 transition-colors"
              >
                {formatarTelefone(ordemServico.cliente_telefone)}
              </a>
            ) : (
              "-"
            )}
          </Campo>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
          Local de execução
        </h2>

        <div className="border border-gray-400 rounded-lg p-4 bg-gray-50 shadow-sm shadow-gray-100">
          <p className="text-sm font-medium text-gray-800 break-words">
            {formatarEnderecoExecucao(ordemServico)}
          </p>
        </div>
      </section>

      <section>
        {/*
         * O modal fica dentro da seção, e não solto entre as seções: como
         * filho direto do container com space-y, o fundo fixo receberia a
         * margem de baixo e deixaria uma faixa sem escurecer no pé da janela.
         */}
        <ModalItemOrdemServico
          item={itemSelecionado}
          onFechar={() => setItemSelecionado(null)}
        />

        <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
          Itens do orçamento
        </h2>

        {itens.length === 0 ? (
          <p className="text-sm text-gray-500 italic">
            Nenhum item encontrado.
          </p>
        ) : (
          <TabelaItensOrdemServico
            itens={itens}
            onVerDetalhes={setItemSelecionado}
          />
        )}
      </section>
    </>
  );
}
