import React from 'react'
import { Link } from 'react-router-dom';

let orcamento = true;
let nomeOrcamento = 1;

export function DetalharOrcamento2() {
  return (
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
  )
}