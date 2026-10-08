import React from 'react'
import { Checkbox } from "./Checkbox"
import { Radio } from './Radio'
import { TextArea } from './TextArea'
import { Label } from './Label'

export function ModalRascunhoP({ estaAberto, setModalRascunho }) {
  if (estaAberto) {
    return (
      <div>
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm max-h-[90vh] md:max-w-4xl  max-h-[80vh] md:ml-64 z-60 rounded-lg bg-white p-6 shadow-xl">
            <button
              onClick={setModalRascunho}
              className="flex ml-auto text-gray-700"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
            </button>

            <div>
              <div className="flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6 text-yellow-500">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
                </svg>
                <h1 className="text-lg font-semibold">Dados do orçamento não preenchidos!</h1>
              </div>

              <h3 className="font-semibold ml-8 mt-8">Deseja salvar orçamento como rascunho?</h3>

              <div className="ml-16 mt-2">
                <h3 className="text-gray-700 font-medium mt-4 mb-2">
                  <span className="text-red-500">* </span>Justificativa
                </h3>

                <div className="w-full max-w-lg">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <Radio name="JUSTIFICATIVA" value="PESQUISA" rotulo="Pesquisa" />
                    <Radio name="JUSTIFICATIVA" value="PRECO_CONCORRENTE" rotulo="Preço concorrente" className="md:ml-12" />
                    <Radio name="JUSTIFICATIVA" value="ANALISE" rotulo="Análise" />
                    <Radio name="JUSTIFICATIVA" value="PROPOSTA" rotulo="Montagem de proposta" className="md:ml-12" />
                    <div className="md:col-span-2">
                      <Radio name="JUSTIFICATIVA" value="OUTRO" rotulo="Outro:" />
                      <div className="mt-2 pl-6 pr-6">
                        <TextArea />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className='flex justify-end gap-2 mt-4'>
              <button
                type="button"
                onClick={setModalRascunho}
                className="px-4 py-2 border border-gray-300 bg-gray-200 text-gray-500 rounded hover:bg-gray-300 transition-colors flex items-center justify-center text-sm font-medium outline-none focus:bg-gray-300 focus:ring-2 focus:ring-gray-200"
              >
                Voltar
              </button>

              <button
                type="button"
                title="Adicionar item"
                onClick={setModalRascunho}
                className="px-3 py-1 text-sm border border-blue-600 text-blue-600 bg-blue-100 rounded hover:bg-blue-200 transition-colors focus:ring-1 focus:ring-gray-400 cursor-pointer" 
              >
                Salvar Rascunho
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }
}