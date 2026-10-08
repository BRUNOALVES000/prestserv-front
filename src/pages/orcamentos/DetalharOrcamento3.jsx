import React, { useState } from 'react'
import { Link } from 'react-router-dom';
import { ModalItemDetalhes } from '../../components/ModalItemDetalhes';
import { ModalItemDetalhes2 } from '../../components/ModalItemDetalhes2';

let orcamento = true;
let nomeOrcamento = 1;

export function DetalharOrcamento3() {
  const [modalItem1, setModalItem1] = useState(false);
  const [modalItem2, setModalItem2] = useState(false);

  return (
   <>
    <ModalItemDetalhes estaAberto={modalItem1} setModalItem1={() => setModalItem1(!modalItem1)} />
    <ModalItemDetalhes2 estaAberto={modalItem2} setModalItem2={() => setModalItem2(!modalItem2)} />

    <div className="max-w-4xl mx-auto bg-white border border-gray-300 shadow-xl rounded-lg mt-6 overflow-hidden">
      <div className="p-6 border-b border-gray-300 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gray-50">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Orçamento 1</h1>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-sm font-medium text-gray-500">ID: 1</span>
            <span className={`inline-flex justify-center w-16 px-2 py-0.5 text-xs font-semibold rounded-lg border ${
              orcamento
                ? "bg-green-100 text-green-700 border-green-200"
                : "bg-gray-200 text-gray-700 border-gray-300"
            }`}>
              {orcamento ? "Ativo" : "Inativo"}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 md:gap-3">
          <Link
            to="/orcamentos"
            title="Voltar à lista"
            className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-200 rounded-full transition-colors outline-none focus:bg-gray-200 flex justify-center items-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
            </svg>
          </Link>

          <div className="w-px h-8 bg-gray-300 mx-1"></div>

          <button
            type="button"
            onClick={() => {}}
            title='Download do orçamento'
            className="p-2 text-amber-600 hover:text-amber-800 hover:bg-amber-100 rounded-full transition-colors focus:bg-amber-100 focus:outline-none flex justify-center items-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m.75 12 3 3m0 0 3-3m-3 3v-6m-1.5-9H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => {}}
            className={`p-2 rounded-full transition-colors flex items-center justify-center
              ${orcamento
                ? "text-red-500 hover:text-red-700 hover:bg-red-100 focus:bg-red-100 focus:outline-none"
                : "text-green-500 hover:text-green-700 hover:bg-green-100 focus:bg-green-100 focus:outline-none"
              }
              disabled:opacity-50 disabled:cursor-not-allowed
            `}
          >
            {orcamento ? (
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
            )}
          </button>

          <Link
            to="orcamentos"
            title="Editar orçamento"
            className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-full transition-colors focus:bg-blue-100 focus:outline-none flex justify-center items-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
            </svg>
          </Link>
        </div>
      </div>

      <div className="p-6 space-y-8">
        <section>
          <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">Dados do orçamento</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
            <div>
              <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Cliente</span>
              <span className="text-gray-900 font-medium">João Silva</span>
            </div>

            <div>
              <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Responsável comercial</span>
              <span className="text-gray-900 font-medium">Maria Oliveira</span>
            </div>

            <div>
              <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Data de cadastro</span>
              <span className="text-gray-900 font-medium">14/06/2026</span>
            </div>

            <div>
              <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Data de validade</span>
              <span className="text-gray-900 font-medium">14/07/2026</span>
            </div>

            <div>
              <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Endereço</span>
              <span className="text-gray-900 font-medium">Rua C, N° 12 Complemento: Esquina Bairro: Vera Cruz Goianésia-GO CEP: 76382220 Tipo:Residêncial</span>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">Itens do orçamento</h2>

          <div className="overflow-x-auto w-full border border-gray-300 bg-white rounded-lg shadow-sm mt-8">
            <table className="w-full text-sm text-left border-collapse table-fixed min-w-[760px]">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {/*<th className="px-4 py-3 font-semibold whitespace-nowrap w-18 ml-1">N°</th>*/}
                  {/*<th className="px-4 py-3 font-semibold whitespace-nowrap w-32">Cliente</th>*/}
                  {/*<th className="px-4 py-3 font-semibold whitespace-nowrap w-22">Data</th>*/}
                  <th className="px-4 py-3 font-semibold whitespace-nowrap w-44">Serviço</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap w-16">Tipo</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-20">Preço (R$)</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-16">Quantidade</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-20">Total (R$)</th>
                  {/*<th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-44">Status</th>*/}
                  {/*<th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-26">Responsável</th>*/}
                  <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-16">Ações</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="px-4 py-3 w-44 truncate max-w-0">
                    Instalação de tomada sobreposta
                  </td>
                  <td className="px-4 py-3 w-16 truncate max-w-0">
                    Fixo
                  </td>
                  <td className="px-4 py-3 w-20 text-center truncate max-w-0">
                    600.000,00
                  </td>
                  <td className="px-4 py-3 w-16 text-center truncate max-w-0">
                    2
                  </td>
                  <td className="px-4 py-3 w-20 text-center truncate max-w-0">
                    120,00
                  </td>
                  <td className="px-4 py-3 w-16">
                    <div className="flex items-center justify-center">
                      <button
                        type="button"
                        title="Ver detalhes"
                        onClick={() => setModalItem1(true)}
                        className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-full transition-colors focus:bg-blue-100 focus:outline-none flex justify-center items-center"
                      >
                        <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                        </svg>
                      </button>

                      {/*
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
                      */}
                    </div>
                  </td>
                </tr>
              </tbody>
              <tbody>
                <tr>
                  <td className="px-4 py-3 w-44 truncate max-w-0">
                    Falha elétrica
                  </td>
                  <td className="px-4 py-3 w-16 truncate max-w-0">
                    Avaliação
                  </td>
                  <td className="px-4 py-3 w-20 text-center truncate max-w-0">
                    300,00
                  </td>
                  <td className="px-4 py-3 w-16 text-center truncate max-w-0">
                    1
                  </td>
                  <td className="px-4 py-3 w-20 text-center truncate max-w-0">
                    300,00
                  </td>
                  <td className="px-4 py-3 w-16">
                    <div className="flex items-center justify-center">
                      <button
                        type="button"
                        title="Ver detalhes"
                        onClick={() => setModalItem2(true)}
                        className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-full transition-colors focus:bg-blue-100 focus:outline-none flex justify-center items-center"
                      >
                        <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                        </svg>
                      </button>

                      {/*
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
                      */}
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/*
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
          */}

          {/*
          <div className="space-y-4 mt-4 border border-gray-300 rounded p-3 shadow-sm bg-gray-50">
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
          */}
        </section>

        <section>
          <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">Valor do orçamento</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
            <div>
              <span className="block text-xs font-medium text-gray-500 uppercase mb-1">Valor total (R$)</span>
              <span className="text-gray-900 font-medium">420,00</span>
            </div>
          </div>
        </section>
      </div>
    </div>
   </>
  )
}