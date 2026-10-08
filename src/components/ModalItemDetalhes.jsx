import React from 'react'

export function ModalItemDetalhes({ estaAberto, setModalItem1 }) {
  if (estaAberto) {
    return (
      <div>
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-4xl max-h-[90vh] ml-64 bg-white rounded-lg shadow-xl relative flex flex-col overflow-hidden">
            <div className="p-6 overflow-y-auto w-full h-full">
              <button
                onClick={setModalItem1}
                className="flex ml-auto text-gray-700"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
              </button>

              <div className="space-y-4 mt-4 border border-gray-300 rounded p-3 shadow-sm bg-gray-50">
                <span className="font-semibold text-sm text-gray-700">Item 1</span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6 mt-4">
                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Serviço</span>
                    <span className="text-gray-900 font-medium">Instalação de tomada sobreposta</span>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Tipo de Preço</span>
                    <span className="text-gray-900 font-medium">Fixo</span>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Contabilizado por</span>
                    <span className="text-gray-900 font-medium">Unidade</span>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Preço unitário (R$)</span>
                    <span className="text-gray-900 font-medium">60,00</span>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Quantidade</span>
                    <span className="text-gray-900 font-medium">2</span>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Total do item  (R$)</span>
                    <span className="text-gray-900 font-medium">120,00</span>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Descrição</span>
                    <span className="text-gray-900 font-medium">Sistema X: Incluso montagem de infraestrutura por canaleta, até 6 metros, metros excedentes deverão ser contabilizados pelo valor por metro de infraestrutura.</span>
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