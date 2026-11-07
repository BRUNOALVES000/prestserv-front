import React from "react";
import { Link } from "react-router-dom";

import Campo from "../comum/Campo";
import { TIPO_PRECO_SERVICO_LABEL } from "../../constants/servicos";
import { UNIDADE_MEDIDA_ITEM_LABEL } from "../../constants/orcamentos";
import {
  formatarDataHora,
  formatarEnderecoExecucao,
  formatarQuantidade,
  formatarTelefone,
} from "../../utils/formatacao";

/*
 * Item do orçamento de origem, sem preços: a ordem de serviço não os
 * recebe da API.
 */
function ItemOrdemServico({ item }) {
  return (
    <li className="border border-gray-300 rounded-lg p-4 bg-gray-50">
      <p className="text-sm font-semibold text-gray-800">
        {item.nome_servico || "-"}
      </p>

      <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-y-3 gap-x-6">
        <Campo rotulo="Tipo">
          {TIPO_PRECO_SERVICO_LABEL[item.tipo_preco] || item.tipo_preco || "-"}
        </Campo>

        <Campo rotulo="Unidade">
          {UNIDADE_MEDIDA_ITEM_LABEL[item.unidade_medida] ||
            item.unidade_medida ||
            "-"}
        </Campo>

        <Campo rotulo="Quantidade">{formatarQuantidade(item.quantidade)}</Campo>
      </div>

      {item.descricao_servico && (
        <div className="mt-3">
          <Campo
            rotulo="Descrição do serviço"
            classeValor="whitespace-pre-wrap"
          >
            {item.descricao_servico}
          </Campo>
        </div>
      )}

      {item.descricao_comercial && (
        <div className="mt-3">
          <Campo
            rotulo="Descrição comercial"
            classeValor="whitespace-pre-wrap"
          >
            {item.descricao_comercial}
          </Campo>
        </div>
      )}

      {item.parecer_tecnico && (
        <div className="mt-3">
          <Campo rotulo="Parecer técnico" classeValor="whitespace-pre-wrap">
            {item.parecer_tecnico}
          </Campo>
        </div>
      )}
    </li>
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
        <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
          Itens do orçamento
        </h2>

        {itens.length === 0 ? (
          <p className="text-sm text-gray-500 italic">
            Nenhum item encontrado.
          </p>
        ) : (
          <ul className="space-y-3">
            {itens.map((item) => (
              <ItemOrdemServico key={item.id} item={item} />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
