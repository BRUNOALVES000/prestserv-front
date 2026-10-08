import React, { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { useNavigate, Link } from "react-router-dom";

import { cpf, cnpj } from "cpf-cnpj-validator";
import validator from "validator";
import { isValidPhoneNumber } from "libphonenumber-js";

const somenteDigitos = (v) => (v ?? "").replace(/\D/g, "");

function extrairErros(erro) {
  if (!erro) return [];
  if (typeof erro === "string") return [{ titulo: "Erro", msg: erro }];

  const listaErros = [];

  function processarObjeto(obj, prefixo = "") {
    Object.entries(obj).forEach(([campo, valor]) => {
      const titulo = mapaCampos[campo] || campo;
      const tituloFinal = prefixo ? `${prefixo} - ${titulo}` : titulo;

      if (Array.isArray(valor)) {
        valor.forEach((item, index) => {
          if (typeof item === "object" && item !== null) {
            processarObjeto(item, `${tituloFinal} ${index + 1}`);
          } else {
            listaErros.push({titulo: tituloFinal, msg: item});
          }
        });
      } else if (typeof valor === "object" && valor !== null) {
        processarObjeto(valor, tituloFinal);
      } else {
        listaErros.push({ titulo: tituloFinal, msg: String(valor) });
      }
    });
  }

  if (typeof erro == "object") {
    processarObjeto(erro);
    return listaErros.length > 0 ? listaErros : [{ titulo: "Erro", msg: "Erro desconhecido." }];
  }

  return [{ titulo: "Erro", msg: "Ocorreu um erro inesperado." }];
}

const mapaCampos = {
  detail: "Mensagem do Sistema",
  non_field_errors: "Atenção",
  enderecos: "Endereço",
  nome: "Nome",
  documento: "Documento",
  telefone: "Telefone",
  email: "E-mail",
  cep: "CEP",
  logradouro: "Logradouro",
  numero: "Número",
  complemento: "Complemento",
  bairro: "Bairro",
  cidade: "Cidade",
  estado: "Estado",
};

const ufs = [
  "AC", "AL", "AM", "AP", "BA", "CE", "DF", "ES", "GO",
  "MA", "MG", "MS", "MT", "PA", "PB", "PE", "PI", "PR",
  "RJ", "RN", "RO", "RR", "RS", "SC", "SE", "SP", "TO"
];

export function ModalClienteForm({ estaAberto, setModalClienteForm, onSubmit, defaultValues, modoEdicao = false }) {
  const navigate = useNavigate();
  const [erroServidor, setErroServidor] = useState(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onBlur",
    defaultValues: {
      nome: "",
      documento: "",
      email: "",
      telefone: "",
      enderecos: [
        {
          idDoBanco: "",
          tipo: "RES",
          cep: "",
          logradouro: "",
          numero: "",
          complemento: "",
          bairro: "",
          cidade: "",
          estado: ""
        }
      ],
    },
  });

  // Normalização dos dados do backend para o form
  useEffect(() => {
    if (defaultValues) {
      reset({
        ...defaultValues,
        enderecos: Array.isArray(defaultValues.enderecos)
          ? defaultValues.enderecos.map((endereco) => ({
              ...endereco,
              idDoBanco: endereco.id, // ID REAL vindo do backend
              id: undefined, // evita conflito com o id interno do RHF
            }))
          : [],
      });
    }
  }, [defaultValues, reset]);

  // Array dinâmico de endereços
  const {
    fields: enderecos,
    append: adicionarEndereco,
    remove: removerEndereco,
  } = useFieldArray({
    control,
    name: "enderecos",
  });

  function adicionarEnderecoForm() {
    adicionarEndereco({
      idDoBanco: "",
      tipo: "RES",
      cep: "",
      logradouro: "",
      numero: "",
      complemento: "",
      bairro: "",
      cidade: "",
      estado: "",
    });
  }

  // submissão do formulario com normalização de dados do form para o backend
  async function handleFormSubmit(dados) {
    try {
      setErroServidor(null);

      const payload = {
        ...dados,
        documento: somenteDigitos(dados.documento),
        telefone: somenteDigitos(dados.telefone),

        ...(dados.email?.trim() ? { email: dados.email.trim() } : {}),

        enderecos: Array.isArray(dados.enderecos)
          ? dados.enderecos.map((endereco) => ({
              ...endereco,
              cep: somenteDigitos(endereco.cep),
              estado: endereco.estado.toUpperCase(),
              id: endereco.idDoBanco ? endereco.idDoBanco : undefined, // reenviar ID REAL ao backend
              idDoBanco: undefined, // não faz parte do backend
            }))
          : [],
      };

      const clienteSalvo = await onSubmit(payload);
      const idDestino = clienteSalvo?.id ?? defaultValues?.id;
      if (!idDestino) throw new Error("Servidor não retornou id do cliente.");
      navigate(`/clientes/${idDestino}`);
    } catch (error) {
      console.error("Erro ao salvar cliente:", error);

      if (error?.response?.data) {
        setErroServidor(error.response.data);
      } else if (error?.message){
        setErroServidor(error.message);
      } else {
        setErroServidor("Erro inesperado ao salvar cliente.");
      }
    }
  }

  const mensagensErro = extrairErros(erroServidor);

  if (estaAberto) {
    return (
      <div>
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-4xl max-h-[90vh] ml-64 bg-white rounded-lg shadow-xl relative flex flex-col overflow-hidden">
            {/*
            <button
              onClick={setModalClienteForm}
              className="flex ml-auto text-gray-700"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
            </button>
            */}

            <div className="p-6 overflow-y-auto w-full h-full">
            <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">

              <div className="flex items-center justify-between">
                {/* Cabeçalho */}
                <div>
                  <h1 className="text-2xl font-bold">
                    {modoEdicao ? "Editar Cliente" : "Novo Cliente"}
                  </h1>
                </div>

                <button
                  onClick={setModalClienteForm}
                  className="flex ml-auto text-gray-700"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                  </svg>
                </button>
              </div>

              {/* Erros do servidor */}
              {mensagensErro.length > 0 && (
                <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md shadow-sm mb-6">
                  <div className="flex items-start">

                    <div className="flex-shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6 text-red-600">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
                      </svg>
                    </div>

                    <div className="ml-3">
                      <h3 className="text-sm font-bold text-red-800">
                        Não foi possível salvar o cliente
                      </h3>

                      <ul className="mt-2 text-sm text-red-700 list-disc list-inside space-y-1">
                        {mensagensErro.map((item, i) => (
                          <li key={i}>
                            <strong>{item.titulo}:</strong> {item.msg}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* Dados básicos */}
              <h2 className="text-lg font-semibold mb-1">Dados pessoais</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Nome */}
                <div>
                  <label className="block text-sm font-medium mb-1">
                    <span className="text-red-500">* </span>Nome
                  </label>
                  <input
                    type="text"
                    maxLength={200}
                    {...register("nome", {
                      required: "Campo obrigatório.",
                      //maxLength: { value: 200, message: "Máximo de 200 caracteres."},
                    })}
                    className="w-full border border-gray-300 shadow-sm rounded px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-400"
                  />
                  {errors.nome && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.nome.message}
                    </p>
                  )}
                </div>

                {/* Documento */}
                <div>
                  <label className="block text-sm font-medium mb-1">
                    <span className="text-red-500">* </span>Documento (CPF/CNPJ)
                  </label>
                  <input
                    type="text"
                    maxLength={18}
                    readOnly={modoEdicao}
                    title={modoEdicao ? "O documento não pode ser alterado após o cadastro." : ""}
                    {...register("documento", {
                      required: "Campo obrigatório.",
                      //maxLength: { value: 18, message: "Máximo de 18 caracteres."},
                      validate: (v) => {
                        const n = somenteDigitos(v);
                        return cpf.isValid(n) || cnpj.isValid(n) || "CPF ou CNPJ inválido.";
                      },
                    })}
                    className={`w-full border shadow-sm rounded px-3 py-2 text-sm outline-none focus:ring-1 ${
                      modoEdicao
                        ? "bg-gray-50 border-gray-200 text-gray-600 cursor-not-allowed focus:ring-gray-200"
                        : "bg-white border-gray-300 focus:ring-gray-400"
                    }`}
                  />
                  {errors.documento && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.documento.message}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium mb-1">E-mail</label>
                  <input
                    type="email"
                    maxLength={200}
                    {...register("email", {
                      validate: (v) => !v || validator.isEmail(v) || "E-mail inválido.",
                    })}
                    className="w-full border border-gray-300 shadow-sm rounded px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-400"
                  />
                  {errors.email && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                {/* Telefone */}
                <div>
                  <label className="block text-sm font-medium mb-1">
                    <span className="text-red-500">* </span>Telefone
                  </label>
                  <input
                    type="text"
                    maxLength={20}
                    placeholder="(99)996960000"
                    {...register("telefone", {
                      required: "Campo obrigatório.",
                      validate: (v) => {
                        const n = somenteDigitos(v);
                        if (n.length < 10 || n.length > 11) return "Telefone deve ter DDD + número.";
                        return isValidPhoneNumber(`+55${n}`) || "Telefone inválido.";
                      },
                    })}
                    className="w-full border border-gray-300 shadow-sm rounded px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-400"
                  />
                  {errors.telefone && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.telefone.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Endereços */}
              {/* button Adicionar: outline-none focus:bg-blue-200 focus:ring-1 focus:ring-blue-600 */}
              <div className="border-t border-gray-400 pt-4">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-lg font-semibold">Endereços</h2>
                  <button
                    type="button"
                    onClick={adicionarEnderecoForm}
                    className="px-3 py-1 text-sm border border-blue-600 text-blue-600 bg-blue-100 rounded hover:bg-blue-200 transition-colors focus:ring-1 focus:ring-gray-400" 
                  >
                    Adicionar
                  </button>
                </div>
                {/* Atenção */}
                {enderecos.length <= 1 && (
                  <p className="text-sm text-gray-500">
                    O cliente deve possuir pelo menos um endereço.
                  </p>
                )}

                <div className="space-y-4 mt-2">
                  {enderecos.map((field, index) => {
                    const remocaoPermitida = enderecos.length > 1;
                    const msgTipo = errors.enderecos?.[index]?.tipo?.message;
                    const msgCep = errors.enderecos?.[index]?.cep?.message;
                    const msgLogradouro = errors.enderecos?.[index]?.logradouro?.message;
                    const msgNumero = errors.enderecos?.[index]?.numero?.message;
                    const msgComplemento = errors.enderecos?.[index]?.complemento?.message;
                    const msgBairro = errors.enderecos?.[index]?.bairro?.message;
                    const msgCidade = errors.enderecos?.[index]?.cidade?.message;
                    const msgEstado = errors.enderecos?.[index]?.estado?.message;

                    return (
                      <div key={field.id} className="border border-gray-300 rounded p-3 bg-white shadow-sm">

                        {/* Registro do id como hidden */}
                        <input
                          type="hidden"
                          {...register(`enderecos.${index}.idDoBanco`)}
                          defaultValue={field.idDoBanco} // Garante o valor inicial
                        />

                        <div className="flex items-center justify-between mb-2">
                          <span className="font-semibold text-sm text-gray-700">Endereço {index + 1}</span>

                          {/* Remover somente se for endereço novo */}
                          {/* className="text-xs text-red-500 hover:underline"> */}
                          {/* {enderecos.length > 1 && ( */}
                          {/* onClick={() => removerEndereco(index)} */}
                          <button
                            type="button"
                            title={
                              remocaoPermitida
                                ? "Remover este endereço"
                                : "O cliente deve possuir pelo menos um endereço."
                            }
                            onClick={() => {
                              if (window.confirm(`Deseja realmente remover este endereço?`)) {
                                removerEndereco(index);
                              }
                            }}
                            disabled={!remocaoPermitida}
                            className={`p-1.5 rounded-md flex items-center justify-center transition-colors focus:outline-none focus:ring-1
                              ${remocaoPermitida
                                ? "text-gray-500 hover:bg-red-100 hover:text-red-600 focus:ring-red-400"
                                : "text-gray-300 cursor-not-allowed focus:ring-gray-300"
                              }
                            `}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-5">
                              <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                            </svg>
                          </button>
                        </div>

                        {/* Tipo + CEP */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-2">
                          <div>
                            <label className="block text-xs font-medium mb-1">
                              <span className="text-red-500">* </span>Tipo
                            </label>
                            <select
                              {...register(`enderecos.${index}.tipo`, {
                                required: "Campo obrigatório.",
                              })}
                              defaultValue={field.tipo || "RES"}
                              className="w-full border border-gray-300 bg-white shadow-sm rounded px-2 py-1 text-sm outline-none focus:ring-1 focus:ring-gray-400"
                            >
                              <option value="RES">Residencial</option>
                              <option value="COM">Comercial</option>
                            </select>
                            {msgTipo && <p className="text-red-500 text-xs mt-1">{msgTipo}</p>}
                          </div>

                          <div>
                            <label className="block text-xs font-medium mb-1">
                              <span className="text-red-500">* </span>CEP
                            </label>
                            <input
                              type="text"
                              maxLength={9}
                              {...register(`enderecos.${index}.cep`, {
                                required: "Campo obrigatório.",
                                validate: (v) => { 
                                  const n = somenteDigitos(v);
                                  return n.length === 8 || "CEP deve ter 8 dígitos.";
                                },
                              })}
                              className="w-full border border-gray-300 bg-white shadow-sm rounded px-2 py-1 text-sm outline-none focus:ring-1 focus:ring-gray-400"
                            />
                            {msgCep && <p className="text-red-500 text-xs mt-1">{msgCep}</p>}
                          </div>
                        </div>

                        {/* Logradouro / Número / Complemento */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-2">
                          <div>
                            <label className="block text-xs font-medium mb-1">
                              <span className="text-red-500">* </span>Logradouro
                            </label>
                            <input
                              type="text"
                              maxLength={200}
                              {...register(`enderecos.${index}.logradouro`, {
                                required: "Campo obrigatório.",
                                //maxLength: { value: 200, message: "Máximo de 200 caracteres."},
                              })}
                              className="w-full border border-gray-300 shadow-sm rounded px-2 py-1 text-sm outline-none focus:ring-1 focus:ring-gray-400"
                            />
                            {msgLogradouro && <p className="text-red-500 text-xs mt-1">{msgLogradouro}</p>}
                          </div>

                          <div>
                            <label className="block text-xs font-medium mb-1">
                              <span className="text-red-500">* </span>Número
                            </label>
                            <input
                              type="text"
                              maxLength={10}
                              {...register(`enderecos.${index}.numero`, {
                                required: "Campo obrigatório.",
                                //maxLength: { value: 10, message: "Máximo de 10 caracteres."},
                              })}
                              className="w-full border border-gray-300 shadow-sm rounded px-2 py-1 text-sm outline-none focus:ring-1 focus:ring-gray-400"
                            />
                            {msgNumero && <p className="text-red-500 text-xs mt-1">{msgNumero}</p>}
                          </div>

                          <div>
                            <label className="block text-xs font-medium mb-1">
                              <span className="text-red-500">* </span>Complemento
                            </label>
                            <input
                              type="text"
                              maxLength={200}
                              {...register(`enderecos.${index}.complemento`, {
                                required: "Campo obrigatório.",
                                //maxLength: { value: 200, message: "Máximo de 200 caracteres."},
                              })}
                              className="w-full border border-gray-300 shadow-sm rounded px-2 py-1 text-sm outline-none focus:ring-1 focus:ring-gray-400"
                            />
                            {msgComplemento && <p className="text-red-500 text-xs mt-1">{msgComplemento}</p>}
                          </div>
                        </div>

                        {/* Bairro / Cidade / Estado */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-xs font-medium mb-1">
                              <span className="text-red-500">* </span>Bairro
                            </label>
                            <input
                              type="text"
                              maxLength={100}
                              {...register(`enderecos.${index}.bairro`, {
                                required: "Campo obrigatório.",
                                //maxLength: { value: 100, message: "Máximo de 100 caracteres."},
                              })}
                              className="w-full border border-gray-300 shadow-sm rounded px-2 py-1 text-sm outline-none focus:ring-1 focus:ring-gray-400"
                            />
                            {msgBairro  && <p className="text-red-500 text-xs mt-1">{msgBairro}</p>}
                          </div>

                          <div>
                            <label className="block text-xs font-medium mb-1">
                              <span className="text-red-500">* </span>Cidade
                            </label>
                            <input
                              type="text"
                              maxLength={100}
                              {...register(`enderecos.${index}.cidade`, {
                                required: "Campo obrigatório.",
                                //maxLength: { value: 100, message: "Máximo de 100 caracteres."},
                              })}
                              className="w-full border border-gray-300 shadow-sm rounded px-2 py-1 text-sm outline-none focus:ring-1 focus:ring-gray-400"
                            />
                            {msgCidade && <p className="text-red-500 text-xs mt-1">{msgCidade}</p>}
                          </div>

                          <div>
                            <label className="block text-xs font-medium mb-1">
                              <span className="text-red-500">* </span>UF
                            </label>
                            <select
                              {...register(`enderecos.${index}.estado`, {
                                required: "Campo obrigatório.",
                              })}
                              className="w-full border border-gray-300 shadow-sm rounded px-2 py-1 text-sm uppercase outline-none focus:ring-1 focus:ring-gray-400"
                            >
                              <option value="" disabled>Selecione</option>
                              {ufs.map((uf) => (
                                <option key={uf} value={uf}>
                                  {uf}
                                </option>
                              ))}
                            </select>
                            {msgEstado && <p className="text-red-500 text-xs mt-1">{msgEstado}</p>}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Botão */}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={setModalClienteForm}
                  className="px-4 py-2 border border-gray-300 bg-gray-200 text-gray-500 rounded hover:bg-gray-300 transition-colors flex items-center justify-center text-sm font-medium outline-none focus:bg-gray-300 focus:ring-2 focus:ring-gray-200"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50 transition-colors outline-none focus:bg-green-600 focus:ring-2 focus:ring-green-500"
                >
                  {isSubmitting
                    ? "Salvando..."
                    : modoEdicao
                    ? "Salvar"
                    : "Cadastrar"}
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