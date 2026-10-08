import { React, useState } from 'react'
import { Link } from 'react-router-dom'
import { Label } from './Label'
import { Input } from './Input'
import { Select } from './Select'
import { TextArea } from './TextArea'
import { ModalPrecificacao } from './ModalPrecificacao'

export function OrcForm4({ onSubmit, modoEdicao = false }) {
  const [modalAberto, setModalAberto] = useState(false);

  return (
    <form className='space-y-4'>
      <h1 className="text-2xl font-bold">
        {modoEdicao ? "Editar orçamento" : "Novo orçamento"}
      </h1>

      <h2 className="text-lg font-semibold mb-1">Dados do orçamento</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label titulo="Cliente" />

          <Input
            disabled
            placeholder="Antônio Carlos Rodrigues de Almeida - 62991234567"
            className="cursor-not-allowed"
          />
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
          <Label titulo="Local de execução" />

          <Input
            disabled
            placeholder="Avenida Goiás N° 385 Complemento: Loja Bairro: Centro Goianésia-GO CEP:76382200"
            className="cursor-not-allowed"
          />
        </div>
      </div>

      <div className='border-t border-gray-400 pt-4'>
        <h2 className='text-lg font-semibold mb-2'>Itens do orçamento</h2>

        <ModalPrecificacao estaAberto={modalAberto} setModalAberto={() => setModalAberto(!modalAberto)} />

        <div className="overflow-x-auto w-full border border-gray-300 bg-white rounded-lg shadow-sm mt-8">
          <table className="w-full text-sm text-left border-collapse table-fixed min-w-[760px]">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
              {/*<th className="px-4 py-3 font-semibold whitespace-nowrap w-18 ml-1">N°</th>*/}
              {/*<th className="px-4 py-3 font-semibold whitespace-nowrap w-32">Cliente</th>*/}
              {/*<th className="px-4 py-3 font-semibold whitespace-nowrap w-22">Data</th>*/}
              <th className="px-4 py-3 font-semibold whitespace-nowrap w-40">Serviço</th>
              <th className="px-4 py-3 font-semibold whitespace-nowrap w-16">Tipo</th>
              <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-16">Preço (R$)</th>
              <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-12">Quantidade</th>
              <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-24">Total (R$)</th>
              {/*<th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-44">Status</th>*/}
              {/*<th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-26">Responsável</th>*/}
              <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-20">Ações</th>
              </tr>
            </thead>
            <tbody>
              <td className="px-4 py-3 w-40 truncate max-w-0">
                Instalação de tomada sobreposta
              </td>
              <td className="px-4 py-3 w-24 truncate max-w-0">
                Fixo
              </td>
              <td className="px-4 py-3 w-16 text-center truncate max-w-0">
                600.000,00
              </td>
              <td className="px-4 py-3 w-16 text-center truncate max-w-0">
                2
              </td>
              <td className="px-4 py-3 w-20 text-center truncate max-w-0">
                120,00
              </td>
              <td className="px-4 py-3 w-22">
                <div className="flex items-center justify-center">
                  <button
                    type="button"
                    title="Editar item"
                    onClick={() => setModalAberto(true)}
                    className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-full transition-colors focus:bg-blue-100 focus:outline-none flex justify-center items-center"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    title="Remover item"
                    onClick={() => {}}
                    className= "p-2 rounded-md flex items-center justify-center transition-colors focus:outline-none focus:ring-1 text-gray-500 hover:bg-red-100 hover:text-red-600 focus:ring-red-400"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                    </svg>
                  </button>
                </div>
              </td>
            </tbody>
            <tbody>
              <td className="px-4 py-3 w-40 truncate max-w-0">
                Falha elétrica
              </td>
              <td className="px-4 py-3 w-24 truncate max-w-0">
                Avaliação
              </td>
              <td className="px-4 py-3 w-24 text-center truncate max-w-0">
                -
              </td>
              <td className="px-4 py-3 w-16 text-center truncate max-w-0">
                -
              </td>
              <td className="px-4 py-3 w-20 text-center truncate max-w-0">
                -
              </td>
              <td className="px-4 py-3 w-22">
                <div className="flex items-center justify-center">
                  <button
                    type="button"
                    title="Editar item"
                    onClick={() => setModalAberto(true)}
                    className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-full transition-colors focus:bg-blue-100 focus:outline-none flex justify-center items-center"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    title="Remover item"
                    onClick={() => {}}
                    className= "p-2 rounded-md flex items-center justify-center transition-colors focus:outline-none focus:ring-1 text-gray-500 hover:bg-red-100 hover:text-red-600 focus:ring-red-400"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                    </svg>
                  </button>
                </div>
              </td>
            </tbody>
          </table>
        </div>

        {/*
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
        */}

        {/*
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
        */}

        {/*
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

            <div>
              <Label titulo="Técnico avaliador" />

              <Input disabled placeholder="Nome do técnico" className="cursor-not-allowed" />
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
        */}
      </div>

      <div className="border-t border-gray-400 pt-4 mb-2">
        <h2 className="text-lg font-semibold mb-2">Valor do orçamento</h2>

        <div>
          <Label titulo="Valor total (R$)" className="mt-4" />

          <Input disabled placeholder="420,00" className="w-96 cursor-not-allowed" />
        </div>
      </div>

      <div className="flex justify-end gap-2 mt-6">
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