import React, { useEffect, useState } from "react";

import Campo from "../comum/Campo";
import CaixaMensagem from "../comum/CaixaMensagem";
import { buscarConclusaoOrdemServico } from "../../api/ordensServico";
import { formatarDataHora } from "../../utils/formatacao";

/*
 * A Conclusão é o relatório do serviço e tem rota própria na API, por
 * isso a seção faz a própria busca.
 */
export default function SecaoConclusaoOrdemServico({ ordemServicoId }) {
  const [conclusao, setConclusao] = useState(null);
  const [erroCarregamento, setErroCarregamento] = useState(false);

  /*
   * O estado só muda quando a resposta chega. Se a seção sair da tela
   * antes disso, a resposta é descartada.
   */
  useEffect(() => {
    let ativo = true;

    buscarConclusaoOrdemServico(ordemServicoId)
      .then((dados) => {
        if (ativo) {
          setConclusao(dados);
        }
      })
      .catch((error) => {
        console.error("Erro ao carregar a Conclusão:", error);

        if (ativo) {
          setErroCarregamento(true);
        }
      });

    return () => {
      ativo = false;
    };
  }, [ordemServicoId]);

  return (
    <section>
      <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
        Conclusão
      </h2>

      {erroCarregamento ? (
        <CaixaMensagem titulo="Não foi possível carregar a Conclusão." />
      ) : conclusao === null ? (
        <p className="text-gray-500 text-sm font-bold">
          Carregando Conclusão...
        </p>
      ) : (
        <div className="space-y-5">
          <Campo
            rotulo="Descrição da solução"
            classeValor="whitespace-pre-wrap"
          >
            {conclusao.descricao_solucao || "-"}
          </Campo>

          <Campo rotulo="Observações" classeValor="whitespace-pre-wrap">
            {conclusao.observacoes || "-"}
          </Campo>

          {conclusao.atualizado_em && (
            <p className="text-xs text-gray-500">
              Última atualização:{" "}
              {formatarDataHora(conclusao.atualizado_em)} ·{" "}
              {conclusao.atualizado_por_nome || "-"}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
