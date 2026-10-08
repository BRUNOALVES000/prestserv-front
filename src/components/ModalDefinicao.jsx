import React from 'react'
import { Label } from './Label'
import { Input } from './Input'
import { Select } from './Select'
import { TextArea } from './TextArea'

export function ModalDefinicao({ estaAberto, setModalAberto }) {

  if (estaAberto) {
    return (
      <div>
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-4xl max-h-[90vh] md:ml-64 rounded-lg bg-white p-2 shadow-xl relative flex flex-col overflow-hidden">
            <div className="p-2 overflow-y-auto w-full h-full">
              <form>
                <button
                  onClick={setModalAberto}
                  className="flex ml-auto text-gray-700"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                  </svg>
                </button>

                <div className="space-y-4 mt-4 border border-gray-300 rounded p-3 shadow-sm bg-gray-50">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-2">
                    <div className='space-y-4'>
                      <div>
                        <Label titulo="Serviço" />

                        <Input
                          disabled
                          placeholder='Falha elétrica'
                          className="cursor-not-allowed"
                        />
                      </div>

                      <div>
                        <Label titulo="Tipo de preço" />

                        <Input
                          disabled
                          placeholder="Serviço por avaliação"
                          className="cursor-not-allowed"
                        />
                      </div>
                    </div>

                    <div>
                      <Label titulo="Descrição do serviço" />

                      <TextArea
                        disabled
                        placeholder="Deslocamento, análise das ativiades a serem realizadas, e levantamento de material."
                        className="cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <Label obrigatorio={true} titulo="Técnico avaliador" />

                      <Select defaultValue="">
                        <option value="" disabled>Selecione</option>
                        <option value="Leonardo Pacheco">Leonardo Pacheco</option>
                        <option value="Diego Ribeiro">Diego Ribeiro</option>
                        <option value="Bruno Alves">Bruno Alves</option>
                        <option value="Lorraine Silva">Lorraine Silva</option>
                      </Select>
                    </div>

                    <div>
                      <Label obrigatorio={true} titulo="Data da avaliação" />

                      <Input type="date" />
                    </div>
                  </div>
                </div>

                <div className='flex justify-end mt-4'>
                  <button
                    type="button"
                    title="Adicionar item"
                    onClick={() => {}}
                    className="px-3 py-1 text-sm border border-blue-600 text-blue-600 bg-blue-100 rounded hover:bg-blue-200 transition-colors focus:ring-1 focus:ring-gray-400 cursor-pointer" 
                  >
                    Definir
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    )
  }
}