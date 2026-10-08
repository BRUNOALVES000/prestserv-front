import React from 'react'
import { Link } from 'react-router-dom'
import { Label } from './Label'
import { Input } from './Input'
import { Select } from './Select'
import { TextArea } from './TextArea'

export function OrcForm1b({ onSubmit, modoEdicao = false }) {
  return (
    <form className='space-y-4'>
      <h1 className="text-2xl font-bold">
        {modoEdicao ? "Editar orçamento" : "Novo orçamento"}
      </h1>

      <h2 className="text-lg font-semibold mb-1">Dados do orçamento</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label obrigatorio={true} titulo="Cliente" />

          <Select defaultValue="">
            <option value="" disabled>Selecione</option>
            <option value="Bruno Alves - 62999998888">Bruno Alves - 62999998888</option>
            <option value="Mariana Silva - 62988887777">Mariana Silva - 62988887777</option>
            <option value="Antônio Carlos Rodrigues de Almeida Albuquerque - 62991234567">Antônio Carlos Rodrigues de Almeida Albuquerque - 62991234567</option>
          </Select>
        </div>

        <div>
          <Label titulo="Responsável comercial" />

          <Input
            disabled
            placeholder="Colaborador logado atendente/gestor"
            className="cursor-not-allowed"
          />
        </div>

        <div>
          <Label titulo="Data de Cadastro" />

          <Input
            disabled
            type="date"
            className="cursor-not-allowed" />
        </div>

        <div>
          <Label obrigatorio={true} titulo="Data de validade" />

          <Input type="date" />
        </div>

        <div className='md:col-span-2'>
          <Label obrigatorio={true} titulo="Endereço" />

          <Select defaultValue="">
            <option value="" disabled>Selecione</option>
            <option value="endereco 1 ">Rua F N° 10 Complemento: Esquina com a rua 45 Bairro: Vera Cruz Goianésia-GO CEP:76382220</option>
            <option value="endereco 2 ">Avenida Goiás N° 385 Complemento: Loja Bairro: Centro Goianésia-GO CEP:76382200</option>
          </Select>
        </div>
      </div>

      <div className='border-t border-gray-400 pt-4'>
        <h2 className='text-lg font-semibold mb-2'>Itens do orçamento</h2>

        <div className='flex items-center justify-between mb-2 gap-2'>
          <div>
            <Label obrigatorio={true} titulo="Serviço" />

            <Select defaultValue="">
              <option value="" disabled>Selecione</option>
              <option value="Avaliação técnica">Avaliação técnica</option>
              <option value="Falha elétrica">Falha elétrica</option>
              <option value="Substituição de painel de LED, paflon ou soquete">Substituição painel de LED, paflon ou soquete</option>
              <option value="Instalação de tomda sobreposta">Instalação de tomada sobreposta</option>
            </Select>
          </div>

          <div className='mt-6'>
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

        <div className="space-y-4 mt-4 border border-gray-300 rounded p-3 shadow-sm bg-gray-50">
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-sm text-gray-700">Item 1</span>

            <button
              type="button"
              title="Remover item"
              onClick={() => {}}
              className= "p-1.5 rounded-md flex items-center justify-center transition-colors focus:outline-none focus:ring-1 text-gray-500 hover:bg-red-100 hover:text-red-600 focus:ring-red-400"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
              </svg>
            </button>
          </div>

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

        <div className="space-y-4 mt-4 border border-gray-300 rounded p-3 shadow-sm bg-gray-50">
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-sm text-gray-700">Item 2</span>

            <button
              type="button"
              title="Remover item"
              onClick={() => {}}
              className= "p-1.5 rounded-md flex items-center justify-center transition-colors focus:outline-none focus:ring-1 text-gray-500 hover:bg-red-100 hover:text-red-600 focus:ring-red-400"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
              </svg>
            </button>
          </div>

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
      </div>

      <div className="flex justify-end gap-2">
        <Link
          to="/orcamentos"
          type="button"
          className="px-4 py-2 border border-gray-300 bg-gray-200 text-gray-500 rounded hover:bg-gray-300 transition-colors flex items-center justify-center text-sm font-medium outline-none focus:bg-gray-300 focus:ring-2 focus:ring-gray-200"
        >
          Cancelar
        </Link>

        <Link
          to="/orcamentos"
          type="button"
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50 transition-colors outline-none focus:bg-green-600 focus:ring-2 focus:ring-green-500"
        >
          Salvar
        </Link>
      </div>
    </form>
  )
}