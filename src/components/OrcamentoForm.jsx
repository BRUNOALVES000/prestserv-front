import React from "react";
import { Checkbox } from "./Checkbox";
import { Label } from "./Label";
import { Input } from "./Input";
import { Radio } from "./Radio";
import { TextArea } from "./TextArea";
import { Select } from "./Select";



export default function OrcamentoForm({ onSubmit, modoEdicao = false }) {
  return (
    <form className="space-y-4">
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
          <Label obrigatorio={true} titulo="Status" />

          <Select defaultValue="">
            <option value="" disabled>Selecione</option>
            <option value="RASCUNHO">Rascunho</option>
            <option value="AGUARDANDO_AVALIACAO">Aguardando avaliação</option>
            <option value="AGUARDANDO_APROVACAO">Aguardando aprovação</option>
            <option value="APROVADO">Aprovado</option>
            <option value="REPROVADO">Reprovado</option>
            <option value="CANCELADO">Cancelado</option>
          </Select>
        </div>

        <div>
          <Label obrigatorio={true} titulo="Data de validade" />

          <Input type="date" />
        </div>

        <div>
          <Label obrigatorio={true} titulo="Responsável comercial" />

          <Input
            disabled
            placeholder="Colaborador logado atendente/gestor"
            className="cursor-not-allowed"
          />
        </div>
      </div>

      <div className="border-t border-gray-400 pt-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold mb-2">Itens do orçamento</h2>

          <button
            type="button"
            title="Adicionar item"
            onClick={() => {}}
            className="px-3 py-1 text-sm border border-blue-600 text-blue-600 bg-blue-100 rounded hover:bg-blue-200 transition-colors focus:ring-1 focus:ring-gray-400 cursor-pointer" 
          >
            Adicionar
          </button>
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
              <Label obrigatorio={true} titulo="Serviço" />

              <Select defaultValue="">
                <option value="" disabled>Selecione</option>
                <option value="Avaliação técnica">Avaliação técnica</option>
                <option value="Falha elétrica">Falha elétrica</option>
                <option value="Substituição de painel de LED, paflon ou soquete">Substituição painel de LED, paflon ou soquete</option>
                <option value="Instalação de tomda sobreposta">Instalação de tomada sobreposta</option>
              </Select>
            </div>

            <div>
              <Label titulo="Tipo de preço" />

              <Input disabled placeholder="Serviço por preço fixo" />
            </div>

            <div>
              <Label titulo="Descrição do serviço" />

              <TextArea
                disabled
                placeholder="Sistema X: Incluso montagem de infraestrutura por canaleta, até 6 metros, metros excedentes deverão ser contabilizados pelo valor por metro de infraestrutura."
              />
            </div>

            <div className="space-y-4">
              <div>
                <Label titulo="Unidade de medida" />

                <Input disabled placeholder="Unidade" />
              </div>

              <div>
                <Label titulo="Preço unitário (R$)" />

                <Input disabled placeholder="60,00" />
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

              <Input disabled placeholder="120,00" />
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

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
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

              <div>
                <Label titulo="Tipo de preço" />

                <Input disabled placeholder="Serviço por avaliação" />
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
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <Label titulo="Descrição do serviço" />

                <TextArea
                  disabled
                  placeholder="Deslocamento, análise das atividades a serem realizadas, e levantamento de material."
                />
              </div>

              <div>
                <Label obrigatorio={true} titulo="Descrição da avaliação técnica" />

                <TextArea placeholder="Preenchimento pelo técnico" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <Label obrigatorio={true} titulo="Unidade de medida" />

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

                <Input placeholder="200,00" />
              </div>

              <div>
                <Label obrigatorio={true} titulo="Quantidade" />

                <Input type="number" defaultValue="1" min="1" />
              </div>

              <div>
                <Label titulo="Total do item (R$)" />

                <Input disabled placeholder="200,00" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-400 pt-4 mb-2">
        <h2 className="text-lg font-semibold mb-2">Valor do orçamento</h2>

        <div>
          <Label titulo="Desconto" className="mt-4" />

          <div className="flex flex-wrap items-start gap-6 mt-2">
            <div>
              <Radio name="tipo_desconto" value="PERCENTUAL" rotulo="Percentual" />

              <Input placeholder="0%" className="w-24" />
            </div>

            <div>
              <Radio name="tipo_desconto" value="VALOR" rotulo="Reais" />

              <Input placeholder="0,00" className="w-24" />
            </div>

            <div>
              <Radio name="tipo_desconto" value="SEM_DESCONTO" rotulo="Sem desconto" />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 mt-4">
          <div>
            <Label titulo="Subtotal" className="mt-4" />

            <Input disabled placeholder="Soma dos items" className="w-48" />
          </div>

          <div>
            <Label titulo="Valor total" className="mt-4" />

            <Input disabled placeholder="Subtotal - desconto" className="w-48" />
          </div>
        </div>

        <div>
          <Label titulo="Observações" className="mt-4" />

          <div className="m-3">
            <TextArea
               placeholder="Detalhes sobre valores e condições de desconto."
            />
          </div>
        </div>
      </div>

      <div className="border-t border-gray-400 pt-4 mb-2">
        <h2 className="text-lg font-semibold mb-2">Pagamento</h2>

        <div>
          <Label obrigatorio={true} titulo="Formas de pagamento" className="mb-4" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-3">
            <Checkbox rotulo="Dinheiro" value="DINHEIRO" />
            <Checkbox rotulo="Tranferência bancária" value="TRANSFERENCIA_BANCARIA" />
            <Checkbox rotulo="Cartão de crédito" value="CARTAO_CREDITO" />
            <Checkbox rotulo="Cartão de débito" value="CARTAO_DEBITO" />
            <Checkbox rotulo="PIX" value="PIX" />
            <Checkbox rotulo="Link de pagamento" value="LINK_PAGAMENTO" />
            <Checkbox rotulo="Cheque" value="CHEQUE" />
            <Checkbox rotulo="Boleto" value="BOLETO" />
          </div>
        </div>

        <div>
          <Label obrigatorio={true} titulo="Condições de pagamento" className="mb-4 mt-6" />

          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border border-gray-300 rounded p-3 bg-white shadow-sm">
              <div className="flex items-center">
                <Checkbox rotulo="À vista" valor="A_vista" />
              </div>

              <div className="flex flex-col ml-6">
                <Label titulo="Detalhes" />

                <Input />
              </div>
            </div>

            <div className="border border-gray-300 rounded p-3 bg-white shadow-sm">
              <Checkbox rotulo="Entrada" valor="ENTRADA" />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3 ml-6">
                <div>
                  <Label titulo="Tipo de valor da entrada" className="mb-2" />

                  <div className="flex flex-wrap gap-6">
                    <Radio name="tipo_entrada" value="PERCENTUAL" rotulo="Percentual" />

                    <Radio name="tipo_entrada" value="VALOR" rotulo="Reais" />
                  </div>
                </div>

                <div className="md:w-48 md:ml-auto">
                  <Label titulo="Valor da entrada (% / R$)" />

                  <Input placeholder="30% ou 300,00" />
                </div>

                <div className="md:col-span-2">
                  <Label titulo="Detalhes do restante" />

                  <TextArea rows="4" />
                </div>
              </div>
            </div>

            <div className="border border-gray-300 rounded p-3 bg-white shadow-sm">
              <Checkbox rotulo="Etapas" valor="ETAPAS" />

              <div className="space-y-4 mt-3 ml-6">
                <div className="flex flex-wrap gap-8 mb-8">
                  <div>
                    <Label titulo="N° etapas" />

                    <Input type="number" min="1" defaultValue="2" className="w-24" />
                  </div>

                  <div>
                    <Label titulo="Tipo de valor das etapas" className="mb-2" />

                    <div className="flex flex-wrap gap-4">
                      <Radio name="tipo_valor_etapas" value="PERCENTUAL" rotulo="Percentual" />

                      <Radio name="tipo_valor_etapas" value="VALOR" rotulo="Reais" />
                    </div>
                  </div>

                  <div className="mt-5 ml-auto">
                    <button
                      type="button"
                      title="Atualizar"
                      onClick={() => {}}
                      className="px-3 py-2 text-sm border border-gray-300 text-gray-600 bg-gray-50 rounded-xl hover:bg--100 transition-colors outline-none focus:ring-1 focus:ring-blue-400 cursor-pointer"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
                      </svg>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border border-gray-300 rounded p-3 bg-gray-50 shadow-sm">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-3">
                      <span className="font-semibold text-sm text-gray-700">
                        Etapa 1
                      </span>

                      <div>
                        <Label titulo="Valor (% / R$)" className="mt-1" />

                        <Input placeholder="50% ou 500,00" className="md:w-36" />
                      </div>
                    </div>

                    <Label titulo="Descrição da etapa" />

                    <TextArea
                      rows="3"
                      placeholder="Pagamento Após Término/Para início da infraestrutura."
                      className="bg-white"
                    />
                  </div>

                  <div className="border border-gray-300 rounded p-3 bg-gray-50 shadow-sm">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-3">
                      <span className="font-semibold text-sm text-gray-700">
                        Etapa 2
                      </span>

                      <div>
                        <Label titulo="Valor (% / R$)" className="mt-1" />

                        <Input placeholder="50% ou 500,00" className="md:w-36" />
                      </div>
                    </div>

                    <Label titulo="Descrição da etapa" />

                    <TextArea
                      rows="3"
                      placeholder="Pagamento Após/Para finalização, testes e entrega."
                      className="bg-white"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}