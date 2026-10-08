import React from 'react'
import { Link } from 'react-router-dom'

export function ListaOrcamentosP() {
  return (
    <div className='space-y-4'>
      <h1 className="text-2xl font-bold mb-2">Orçamentos</h1>

      <div className="flex items-center w-full gap-2">
        <div className='flex gap-4'>
          <div className='relative w-full md:max-w-md'>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="ml-2 absolute lef-3 top-1/2 -translate-y-1/2 size-5 text-blue-400 pointer-events-none">
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
            </svg>
            {/* Barra de busca */}
            <input
              type="text"
              placeholder="Buscar por N°, Cliente ou Data"
              className="w-72 border border-blue-600 rounded-full pl-8 pr-4 py-2 text-sm transition-all focus:outline-none focus:ring-1 focus:border-blue-500 focus:ring-blue-500"
            />{/* w-full md:max-w-md */}
          </div>

          <div className='relative w-full md:max-w-md '>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="ml-2 absolute lef-3 top-1/2 -translate-y-1/2 size-5 text-blue-400 pointer-events-none">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
            </svg>
            {/* Barra de busca */}
            <select
              defaultValue=""
              className="w-40 border border-blue-600 rounded-full px-8 py-2 text-sm text-gray-500 transition-all focus:outline-none focus:ring-1 focus:border-blue-500 focus:ring-blue-500"
            >
              <option value="" disabled>Filtrar Status</option>
              <option value="TODOS">Todos</option>
              <option value="APROVADO">Aprovado</option>
              <option value="REPROVADO">Reprovado</option>
              <option value="A enviar">A enviar</option>
            </select>
          </div>
        </div>

        {/*
        <button
          type="button"
          onClick={() => {}}
          title="Buscar"
          className="flex shrink-0 items-center justify-center w-10 h-10 bg-blue-600 text-white rounded-full hover:bg-blue-700 shadow-md hover:shadow-lg transition-all focus:outline-none focus:bg-blue-700 focus:ring-1 focus:ring-blue-500"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
          </svg>
        </button>
        */}

        {/*
        <input
          type="text"
          placeholder="Filtrar status"
          className="w-40 border border-gray-600 rounded-full px-4 py-2 text-sm transition-all focus:outline-none focus:ring-1 focus:border-blue-500 focus:ring-blue-500"
        />

        <button
          type="button"
          onClick={() => {}}
          title="Buscar"
          className="flex shrink-0 items-center justify-center w-10 h-10 bg-blue-600 text-white rounded-full hover:bg-blue-700 shadow-md hover:shadow-lg transition-all focus:outline-none focus:bg-blue-700 focus:ring-1 focus:ring-blue-500"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
          </svg>
        </button>
        */}

        <Link
          to="/orcamentos/novo1a"
          title="Novo orçamento"
          className="flex shrink-0 items-center justify-center w-10 h-10 bg-green-600 text-white rounded-full hover:bg-green-700 shadow-md hover:shadow-lg transition-all focus:outline-none focus:bg-green-700 focus:ring-1 focus:ring-green-500 ml-auto"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="size-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
        </Link>
      </div>

      <div className="overflow-x-auto w-full border border-gray-300 bg-white rounded-lg shadow-xl">
        <table className="w-full text-sm text-left border-collapse table-fixed min-w-[760px]">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
            <th className="px-4 py-3 font-semibold whitespace-nowrap w-18 ml-1">N°</th>
            <th className="px-4 py-3 font-semibold whitespace-nowrap w-48">Cliente</th>
            <th className="px-4 py-3 font-semibold whitespace-nowrap w-22">Data</th>
            <th className="px-4 py-3 font-semibold whitespace-nowrap w-24">Tipo</th>
            <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-24">Valor (R$)</th>
            <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-44">Status</th>
            <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-26">Responsável</th>
            <th className="px-4 py-3 font-semibold whitespace-nowrap text-center w-22">Ações</th>
            </tr>
          </thead>
          <tbody>
            <td className="px-4 py-3 font-medium truncate max-w-0">
              1000
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              Antônio Carlos Rodrigues de Almeida Albuquerque
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              14/06/26
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              Fixo
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              11.120,00
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              <span
                className="inline-flex justify-center w-36 px-2 py-1 rounded-lg text-xs bg-orange-100 text-orange-700 border border-orange-200"
              >
                A enviar
              </span>
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              Atendente
            </td>
            <td className="px-4 py-3">
              <div className="flex items-center justify-center">
                <Link
                  to="/orcamentos/1"
                  title="Ver detalhes"
                  className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors flex items-center justify-center focus:outline-none focus:bg-blue-100"
                >
                  <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                  </svg>
                </Link>

                <Link
                  to=""
                  title="Editar orçamento"
                  className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-full transition-colors focus:bg-blue-100 focus:outline-none flex justify-center items-center"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                  </svg>
                </Link>
              </div>
            </td>
          </tbody>
          <tbody>
            <td className="px-4 py-3 font-medium truncate max-w-0">
              10000
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              Antônio Carlos Rodrigues de Almeida Albuquerque
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              14/06/26
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              Fixo/Avaliação
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              111.120,00
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              <span
                className="inline-flex justify-center w-36 px-2 py-1 rounded-lg text-xs bg-blue-100 text-blue-700 border border-blue-200"
              >
                Aguardando aprovação
              </span>
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              Atendente
            </td>
            <td className="px-4 py-3">
              <div className="flex items-center justify-center gap-3">
                <Link
                  to="/orcamentos/1"
                  title="Ver detalhes"
                  className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors flex items-center justify-center focus:outline-none focus:bg-blue-100"
                >
                  <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                  </svg>
                </Link>
              </div>
            </td>
          </tbody>
          <tbody>
            <td className="px-4 py-3 font-medium truncate max-w-0">
              100000
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              Antônio Carlos Rodrigues de Almeida Albuquerque
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              14/06/2026
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              Fixo
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              1.111.120,00
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              <span
                className="inline-flex justify-center w-36 px-2 py-1 rounded-lg text-xs bg-gray-100 text-gray-700 border border-gray-200"
              >
                Cancelado
              </span>
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              Atendente
            </td>
            <td className="px-4 py-3">
              <div className="flex items-center justify-center gap-3">
                <Link
                  to="/orcamentos/1"
                  title="Ver detalhes"
                  className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors flex items-center justify-center focus:outline-none focus:bg-blue-100"
                >
                  <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                  </svg>
                </Link>
              </div>
            </td>
          </tbody>
          <tbody>
            <td className="px-4 py-3 font-medium truncate max-w-0">
              1
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              Antônio Carlos Rodrigues de Almeida Albuquerque
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              14/06/2026
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              Fixo
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              120,00
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              <span
                className="inline-flex justify-center w-36 px-2 py-1 rounded-lg text-xs bg-gray-100 text-gray-700 border border-gray-200"
              >
                Vencido
              </span>
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              Atendente
            </td>
            <td className="px-4 py-3">
              <div className="flex items-center justify-center gap-3">
                <Link
                  to="/orcamentos/1"
                  title="Ver detalhes"
                  className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors flex items-center justify-center focus:outline-none focus:bg-blue-100"
                >
                  <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                  </svg>
                </Link>
              </div>
            </td>
          </tbody>
          <tbody>
            <td className="px-4 py-3 font-medium truncate max-w-0">
              1
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              Antônio Carlos Rodrigues de Almeida Albuquerque
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              14/06/2026
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              Fixo
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              120,00
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              <span
                className="inline-flex justify-center w-36 px-2 py-1 rounded-lg text-xs bg-red-100 text-red-700 border border-red-200"
              >
                Reprovado
              </span>
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              Atendente
            </td>
            <td className="px-4 py-3">
              <div className="flex items-center justify-center gap-3">
                <Link
                  to="/orcamentos/1"
                  title="Ver detalhes"
                  className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors flex items-center justify-center focus:outline-none focus:bg-blue-100"
                >
                  <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                  </svg>
                </Link>
              </div>
            </td>
          </tbody>
          <tbody>
            <td className="px-4 py-3 font-medium truncate max-w-0">
              1
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              Antônio Carlos Rodrigues de Almeida Albuquerque
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              14/06/2026
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              Avaliação
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              120,00
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              <span
                className="inline-flex justify-center w-36 px-2 py-1 rounded-lg text-xs bg-green-100 text-green-700 border border-green-200"
              >
                Aprovado
              </span>
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              Atendente
            </td>
            <td className="px-4 py-3">
              <div className="flex items-center justify-center gap-3">
                <Link
                  to="/orcamentos/1"
                  title="Ver detalhes"
                  className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors flex items-center justify-center focus:outline-none focus:bg-blue-100"
                >
                  <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                  </svg>
                </Link>
              </div>
            </td>
          </tbody>
          <tbody>
            <td className="px-4 py-3 font-medium truncate max-w-0">
              2
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              João Silva
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              14/06/2026
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              Avaliação
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              -
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              <span
                className="inline-flex justify-center w-36 px-2 py-1 rounded-lg text-xs bg-yellow-100 text-yellow-700 border border-yellow-200"
              >
                Definição técnica
              </span>
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              Gestor
            </td>
            <td className="px-4 py-3">
              <div className="flex items-center justify-center gap-3">
                <Link
                  to="/orcamentos/novo2"
                  title="Ver detalhes"
                  className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors flex items-center justify-center focus:outline-none focus:bg-blue-100"
                >
                  <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                  </svg>
                </Link>
              </div>
            </td>
          </tbody>
          <tbody>
            <td className="px-4 py-3 font-medium truncate max-w-0">
              2
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              João Silva
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              14/06/2026
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              Avaliação
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              -
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              <span
                className="inline-flex justify-center w-36 px-2 py-1 rounded-lg text-xs bg-amber-100 text-amber-700 border border-amber-200"
              >
                Avaliação técnica
              </span>
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              Técnico
            </td>
            <td className="px-4 py-3">
              <div className="flex items-center justify-center gap-3">
                <Link
                  to="/orcamentos/novo3"
                  title="Ver detalhes"
                  className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors flex items-center justify-center focus:outline-none focus:bg-blue-100"
                >
                  <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                  </svg>
                </Link>
              </div>
            </td>
          </tbody>
          <tbody>
            <td className="px-4 py-3 font-medium truncate max-w-0">
              2
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              João Silva
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              14/06/2026
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              Avaliação
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              -
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              <span
                className="inline-flex justify-center w-36 px-2 py-1 rounded-lg text-xs bg-black-100 text-black-700 border border-black-200"
              >
                Precificação
              </span>
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              Gestor
            </td>
            <td className="px-4 py-3">
              <div className="flex items-center justify-center gap-3">
                <Link
                  to="/orcamentos/novo4"
                  title="Ver detalhes"
                  className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors flex items-center justify-center focus:outline-none focus:bg-blue-100"
                >
                  <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                  </svg>
                </Link>
              </div>
            </td>
          </tbody>
          <tbody>
            <td className="px-4 py-3 font-medium truncate max-w-0">
              2
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              João Silva
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              14/06/2026
            </td>
            <td className="px-4 py-3 truncate max-w-0">
              Avaliação
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              420,00
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              <span
                className="inline-flex justify-center w-36 px-2 py-1 rounded-lg text-xs bg-orange-100 text-orange-700 border border-orange-200"
              >
                A enviar
              </span>
            </td>
            <td className="px-4 py-3 text-center truncate max-w-0">
              Atendente
            </td>
            <td className="px-4 py-3">
              <div className="flex items-center justify-center gap-3">
                <Link
                  to="/orcamentos/2"
                  title="Ver detalhes"
                  className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors flex items-center justify-center focus:outline-none focus:bg-blue-100"
                >
                  <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                  </svg>
                </Link>
              </div>
            </td>
          </tbody>
        </table>
      </div>
    </div>
  )
}
