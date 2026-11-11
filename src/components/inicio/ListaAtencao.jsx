import React from "react";
import { Link } from "react-router-dom";

import Selo from "../comum/Selo";
import { STATUS_ORCAMENTO_CLASSE } from "../../constants/orcamentos";
import { SELO_ATRASADA_CLASSE } from "../../constants/ordensServico";
import { formatarData } from "../../utils/formatacao";

/*
 * Texto do tempo de espera do orçamento enviado, em dias.
 */
function textoEspera(dias) {
  if (dias === 0) {
    return "Enviado hoje";
  }

  return dias === 1 ? "Aguardando há 1 dia" : `Aguardando há ${dias} dias`;
}

/*
 * Texto do atraso no início da ordem de serviço, em dias.
 */
function textoAtraso(dias) {
  return dias === 1
    ? "Início atrasado há 1 dia"
    : `Início atrasado há ${dias} dias`;
}

/*
 * O que muda entre os dois tipos de item: o destino, o título, o selo e a
 * linha da data.
 */
const TIPO_ATENCAO = {
  ORCAMENTO: {
    destino: (id) => `/orcamentos/${id}`,
    titulo: (id) => `Orçamento Nº ${id}`,
    classeSelo: STATUS_ORCAMENTO_CLASSE.AGUARDANDO_APROVACAO,
    textoSelo: textoEspera,
    linhaData: (data) => `Enviado em ${formatarData(data)}`,
  },

  ORDEM_SERVICO: {
    destino: (id) => `/ordens-servico/${id}`,
    titulo: (id) => `Ordem de serviço Nº ${id}`,
    classeSelo: SELO_ATRASADA_CLASSE,
    textoSelo: textoAtraso,
    linhaData: (data) => `Data prevista: ${formatarData(data)}`,
  },
};

/*
 * Os orçamentos aguardando aprovação e as ordens de serviço atrasadas, na
 * ordem da resposta. Um tipo desconhecido não aparece.
 */
export default function ListaAtencao({ itens }) {
  const itensConhecidos = itens.filter((item) => TIPO_ATENCAO[item.tipo]);

  if (itensConhecidos.length === 0) {
    return (
      <p className="text-sm text-gray-600">
        Nenhum orçamento ou ordem de serviço precisa de atenção agora.
      </p>
    );
  }

  return (
    <>
      <ul className="space-y-3">
        {itensConhecidos.map((item) => {
          const tipo = TIPO_ATENCAO[item.tipo];

          return (
            <li key={`${item.tipo}-${item.id}`}>
              <Link
                to={tipo.destino(item.id)}
                className="block border border-gray-300 bg-white rounded-lg shadow-sm p-4 hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-gray-800">
                    {tipo.titulo(item.id)}
                  </span>

                  <Selo classe={tipo.classeSelo}>
                    {tipo.textoSelo(item.dias)}
                  </Selo>
                </div>

                <p className="mt-2 text-sm text-gray-900 font-medium break-words">
                  {item.cliente_nome || "-"}
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  {tipo.linhaData(item.data_referencia)}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>

      <p className="mt-2 text-xs text-gray-500">
        Os orçamentos aguardando aprovação há mais tempo e as ordens de serviço com o início atrasado, até 5 itens.
      </p>
    </>
  );
}
