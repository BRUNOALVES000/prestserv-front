import React from 'react'

export function ModalItemDetalhes2({ estaAberto, setModalItem2}) {
  if (estaAberto) {
    return (
      <div>
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-4xl max-h-[90vh] ml-64 p-6 bg-white rounded-lg shadow-xl relative flex flex-col overflow-hidden">
            <div className="overflow-y-auto w-full h-full">
              <button
                onClick={setModalItem2}
                className="flex ml-auto text-gray-700"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
              </button>

              <div className="space-y-4 mt-2 border border-gray-300 rounded p-3 shadow-sm bg-gray-50">
                <span className="font-semibold text-sm text-gray-700">Item 2</span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6 mt-4">
                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Serviço</span>
                    <span className="text-gray-900 font-medium">Falha elétrica</span>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Tipo de Preço</span>
                    <span className="text-gray-900 font-medium">Avaliação</span>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Técnico avaliador</span>
                    <span className="text-gray-900 font-medium">Leonardo Pacheco</span>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Data da avaliação</span>
                    <span className="text-gray-900 font-medium">15/06/2026</span>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Contabilizado por</span>
                    <span className="text-gray-900 font-medium">Completo</span>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Preço unitário (R$)</span>
                    <span className="text-gray-900 font-medium">300,00</span>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Quantidade</span>
                    <span className="text-gray-900 font-medium">1</span>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Total do item</span>
                    <span className="text-gray-900 font-medium">300,00</span>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Descrição do serviço</span>
                    <span className="text-gray-900 font-medium">Deslocamento, análise das ativiades a serem realizadas, e levantamento de material.</span>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Descrição da avaliação</span>
                    <span className="text-gray-900 font-medium">Falta de neutro na alimentação elétrica do quadro de distribuição. Rompimento após entrada do ramal aéreo para dentro da residência, com forro de gesso e telhas articuladas pequenas de barro/cimento.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}