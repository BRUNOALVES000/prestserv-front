import React, { useState } from "react";
import { formatarData } from "../../utils/formatacao";


function ConteudoModalAvaliacaoTecnica({
  item,
  avaliadorResponsavelNome,
  dataAvaliacao,
  parecerInicial,
  onFechar,
  onConfirmar,
}) {
  const [parecerTecnico, setParecerTecnico] = useState(parecerInicial || "");

  const [
    erro,
    setErro,
  ] = useState(null);


  function confirmar() {
    const parecerNormalizado =
      parecerTecnico.trim();

    if (!parecerNormalizado) {
      setErro(
        "Informe a descrição da avaliação técnica."
      );

      return;
    }


    onConfirmar({
      id:
        item.id,

      parecer_tecnico:
        parecerNormalizado,
    });
  }


  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (
          event.target ===
          event.currentTarget
        ) {
          onFechar();
        }
      }}
    >
      <div className="w-full max-w-2xl max-h-[90vh] md:ml-64 bg-white rounded-lg shadow-xl overflow-y-auto">
        <div className="p-5">
          {/* Cabeçalho */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">
              Avaliação técnica do item
            </h2>

            <button
              type="button"
              onClick={
                onFechar
              }
              title="Fechar"
              className="p-1 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors focus:outline-none focus:bg-gray-100"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="size-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                />
              </svg>
            </button>
          </div>


          <div className="space-y-4 border border-gray-300 rounded-lg p-4 shadow-sm bg-gray-50">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Serviço */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  Serviço
                </label>

                <input
                  type="text"
                  readOnly
                  value={
                    item.nome_servico ||
                    ""
                  }
                  className="w-full border border-gray-200 bg-gray-100 text-gray-600 shadow-sm rounded px-3 py-2 text-sm outline-none cursor-not-allowed"
                />
              </div>


              {/* Tipo */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  Tipo de preço
                </label>

                <input
                  type="text"
                  readOnly
                  value="Avaliação"
                  className="w-full border border-gray-200 bg-gray-100 text-gray-600 shadow-sm rounded px-3 py-2 text-sm outline-none cursor-not-allowed"
                />
              </div>


              {/* Descrição */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">
                  Descrição do serviço
                </label>

                <textarea
                  readOnly
                  value={
                    item.descricao_servico ||
                    ""
                  }
                  rows={3}
                  className="w-full border border-gray-200 bg-gray-100 text-gray-600 shadow-sm rounded px-3 py-2 text-sm outline-none resize-none cursor-not-allowed"
                />
              </div>


              {/* Avaliador */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  Avaliador responsável
                </label>

                <input
                  type="text"
                  readOnly
                  value={
                    avaliadorResponsavelNome ||
                    ""
                  }
                  className="w-full border border-gray-200 bg-gray-100 text-gray-600 shadow-sm rounded px-3 py-2 text-sm outline-none cursor-not-allowed"
                />
              </div>


              {/* Data */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  Data da avaliação
                </label>

                <input
                  type="text"
                  readOnly
                  value={formatarData(dataAvaliacao)}
                  className="w-full border border-gray-200 bg-gray-100 text-gray-600 shadow-sm rounded px-3 py-2 text-sm outline-none cursor-not-allowed"
                />
              </div>


              {/* Parecer */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">
                  <span className="text-red-500">
                    *{" "}
                  </span>
                  Descrição da avaliação técnica
                </label>

                <textarea
                  value={
                    parecerTecnico
                  }
                  onChange={(event) => {
                    setParecerTecnico(
                      event.target.value
                    );

                    setErro(
                      null
                    );
                  }}
                  rows={5}
                  maxLength={2000}
                  placeholder="Descreva as constatações técnicas realizadas durante a avaliação..."
                  className="w-full border border-gray-300 bg-white shadow-sm rounded px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-400 resize-y"
                />

                <div className="flex justify-between gap-4 mt-1">
                  <div>
                    {erro && (
                      <p className="text-red-500 text-xs">
                        {erro}
                      </p>
                    )}
                  </div>

                  <p className="text-xs text-gray-500">
                    {
                      parecerTecnico.length
                    }
                    /2000
                  </p>
                </div>
              </div>
            </div>
          </div>


          {/* Rodapé */}
          <div className="flex justify-end gap-2 mt-4">
            <button
              type="button"
              onClick={
                onFechar
              }
              className="px-4 py-2 border border-gray-300 bg-gray-200 text-gray-600 rounded hover:bg-gray-300 transition-colors text-sm font-medium outline-none focus:bg-gray-300 focus:ring-2 focus:ring-gray-200"
            >
              Cancelar
            </button>

            <button
              type="button"
              onClick={
                confirmar
              }
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm font-medium outline-none focus:bg-blue-700 focus:ring-2 focus:ring-blue-500"
            >
              Confirmar avaliação
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


/*
 * Montado só com o modal aberto e com a chave do item: cada abertura
 * começa sem erro e com o parecer já confirmado para o item, ou vazio.
 */
export default function ModalAvaliacaoTecnica({
  estaAberto,
  item,
  avaliadorResponsavelNome,
  dataAvaliacao,
  parecerInicial = "",
  onFechar,
  onConfirmar,
}) {
  if (!estaAberto || !item) {
    return null;
  }

  return (
    <ConteudoModalAvaliacaoTecnica
      key={item.id}
      item={item}
      avaliadorResponsavelNome={avaliadorResponsavelNome}
      dataAvaliacao={dataAvaliacao}
      parecerInicial={parecerInicial}
      onFechar={onFechar}
      onConfirmar={onConfirmar}
    />
  );
}