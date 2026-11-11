import React from "react";
import { Link } from "react-router-dom";

import Selo from "./Selo";

const CLASSE_CARTAO =
  "block border border-gray-300 bg-white rounded-lg shadow-sm p-3";

/*
 * Cartão com um número do painel. O rótulo vai num selo quando há a classe
 * dele. Com destino, o cartão inteiro é um link.
 */
export default function CartaoIndicador({
  rotulo,
  classeSelo,
  valor,
  destino,
  dica,
}) {
  const conteudo = (
    <>
      {classeSelo ? (
        <Selo classe={classeSelo}>{rotulo}</Selo>
      ) : (
        <span className="block text-xs font-medium text-gray-500 uppercase">
          {rotulo}
        </span>
      )}

      <span className="block mt-2 text-2xl font-bold text-gray-800">
        {valor}
      </span>
    </>
  );

  if (!destino) {
    return <div className={CLASSE_CARTAO}>{conteudo}</div>;
  }

  return (
    <Link
      to={destino}
      title={dica}
      className={`${CLASSE_CARTAO} hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500`}
    >
      {conteudo}
    </Link>
  );
}
