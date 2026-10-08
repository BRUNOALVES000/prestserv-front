import React from 'react'
import { Label } from './Label'
import { Input } from './Input'
import { Select } from './Select'
import { TextArea } from './TextArea'

export function ModalPrecificacao({ estaAberto, setModalAberto }) {
  if (estaAberto) {
    return (
      <div>
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/50 p-4">
          <div className="w-4xl h-150 ml-64 z-60 rounded-lg bg-white p-6 shadow-xl">
            <button
              onClick={setModalAberto}
              className="flex ml-auto text-gray-700"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
            </button>

            <div className="space-y-4 mt-4 border border-gray-300 rounded p-3 shadow-sm bg-gray-50 mb-2">

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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
                  <Label titulo="Técnico avaliador" />

                  <Input disabled placeholder="Leonardo Pacheco" className="cursor-not-allowed" />
                </div>

                <div>
                  <Label disabled titulo="Data da avaliação" />

                  <Input disabled type="date" className="cursor-not-allowed" />
                </div>

                <div className='md:col-span-2'>
                  <Label titulo="Descrição da avaliação técnica" />

                  <TextArea
                    disabled
                    placeholder="Falta de neutro na alimentação elétrica do quadro de distribuição. Rompimento após entrada do ramal aéreo para dentro da residência, com forro de gesso e telhas articuladas pequenas de barro/cimento"
                    className="cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div>
                  <Label obrigatorio={true} titulo="Contabilizado por" />

                  <Select defaultValue="">
                    <option value="" disabled>Selecione</option>
                    <option value="Unidade">Unidade</option>
                    <option value="Metro">Metro</option>
                    <option value="Hora">Hora</option>
                    <option value="Completo">Completo</option>
                  </Select>
                </div>

                <div>
                  <Label obrigatorio={true} titulo="Preço definido (R$)" />

                  <Input placeholder="300,00" />
                </div>

                <div>
                  <Label obrigatorio={true} titulo="Quantidade" />

                  <Input type="number" defaultValue="1" min="1" />
                </div>

                <div>
                  <Label titulo="Total do item (R$)" />

                  <Input
                    disabled
                    placeholder="300,00"
                    className="cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            <div className='flex justify-end'>
              <button
                type="button"
                title="Adicionar item"
                onClick={() => {}}
                className="px-3 py-1 text-sm border border-blue-600 text-blue-600 bg-blue-100 rounded hover:bg-blue-200 transition-colors focus:ring-1 focus:ring-gray-400 cursor-pointer" 
              >
                Precificar
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }
}