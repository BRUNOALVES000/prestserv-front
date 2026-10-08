import React, { useState } from 'react'
import { Label } from './Label'
import { Input } from './Input'
import { Select } from './Select'
import { TextArea } from './TextArea'

export function ModalServico({ estaAberto, setModalAberto, tipo="" }) {
  const [tipoServico, setTipoServico] = useState("");

  if (estaAberto) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/50 p-4">
        <div className="w-4xl h-130 ml-64 z-60 rounded-lg bg-white p-6 shadow-xl">
          <button
            onClick={setModalAberto}
            className="flex ml-auto text-gray-700"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
          </button>

          <div className="flex items-center justify-between gap-12">
            <div>
              <Label obrigatorio={true} titulo="Serviço" />

              <Select
                defaultValue=""
                onChange={() => setTipoServico(event.target.value)}
              >
                <option value="" disabled>Selecione</option>
                <option value="Avaliação técnica">Avaliação técnica</option>
                <option value="AVALIACAO">Falha elétrica</option>
                <option value="Substituição de painel de LED, paflon ou soquete">Substituição painel de LED, paflon ou soquete</option>
                <option value="FIXO">Instalação de tomada sobreposta</option>
              </Select>
            </div>

            {/*
            <button
              type="button"
              title="Remover item"
              onClick={() => {}}
              className= "p-1.5 rounded-md flex items-center justify-center transition-colors focus:outline-none focus:ring-1 text-gray-500 hover:bg-red-100 hover:text-red-600 focus:ring-red-400 mt-6"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
              </svg>
            </button>
            */}
          </div>

          <div>
            {tipoServico === "FIXO" ? (
              <div>
                <div className="space-y-4 mt-4 border border-gray-300 rounded p-3 shadow-sm bg-gray-50">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-2">
                    <div>
                      <Label titulo="Serviço" />

                      <Input
                        disabled
                        placeholder='Instalação de tomada sobreposta'
                        className="cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <Label titulo="Tipo de preço" />

                      <Input
                        disabled
                        placeholder="Serviço por preço fixo"
                        className="cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <Label titulo="Descrição do serviço" />

                      <TextArea
                        disabled
                        placeholder="Sistema X: Incluso montagem de infraestrutura por canaleta, até 6 metros, metros excedentes deverão ser contabilizados pelo valor por metro de infraestrutura."
                        className="cursor-not-allowed"
                      />
                    </div>

                    <div className="space-y-4">
                      <div>
                        <Label titulo="Contabilizado por" />

                        <Input disabled placeholder="Unidade" className="cursor-not-allowed" />
                      </div>

                      <div>
                        <Label titulo="Preço unitário (R$)" />

                        <Input disabled placeholder="60,00" className="cursor-not-allowed" />
                      </div>
                    </div>

                    <div>
                      <Label obrigatorio={true} titulo="Quantidade" />

                      <Input
                        defaultValue="2"
                        type="number"
                        min="1"
                      />
                    </div>

                    <div>
                      <Label titulo="Total do item (R$)" />

                      <Input disabled placeholder="120,00" className="cursor-not-allowed" />
                    </div>
                  </div>
                </div>

                <div className='flex justify-end mt-5'>
                  <button
                    type="button"
                    title="Adicionar item"
                    onClick={() => {}}
                    className="px-3 py-1 text-sm border border-blue-600 text-blue-600 bg-blue-100 rounded hover:bg-blue-200 transition-colors focus:ring-1 focus:ring-gray-400 cursor-pointer" 
                  >
                    Adicionar
                  </button>
                </div>
              </div>
            ) : tipoServico === "AVALIACAO" ? (
              <div>
                <div className="space-y-4 mt-20 border border-gray-300 rounded p-3 shadow-sm bg-gray-50">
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
                  </div>
                </div>

                <div className='flex justify-end mt-26'>
                  <button
                    type="button"
                    title="Adicionar item"
                    onClick={() => {}}
                    className="px-3 py-1 text-sm border border-blue-600 text-blue-600 bg-blue-100 rounded hover:bg-blue-200 transition-colors focus:ring-1 focus:ring-gray-400 cursor-pointer" 
                  >
                    Adicionar
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center mt-20 border border-gray-300 m-35 p-4 rounded bg-yellow-300">
                <p className="font-bold text-gray-800 text-lg ">
                  {/*Selecione as opções de serviço com atenção. <br />
                  Alinhando as delimitações, observações e escopo do serviço, <br />
                  com as demandas e expectativas do cliente às nossas soluções.
                  */}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
}