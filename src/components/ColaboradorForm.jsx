import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, Link } from "react-router-dom";

import { cpf } from "cpf-cnpj-validator";
import validator from "validator";
import { isValidPhoneNumber } from "libphonenumber-js";

const somenteDigitos = (v) => (v ?? "").replace(/\D/g, "");

function normalizarTextoComparacao(valor) {
  return (valor || "")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();
}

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
{/*
function normalizarCargoAcesso(cargo) {
  const cargoNormalizado = (cargo || "").trim().toUpperCase();

  const mapa = {
    ATENDENTE: "ATENDENTE",
    GESTOR: "GESTOR",
    TECNICO: "TECNICO",
    TÉCNICO: "TECNICO",
  };

  return mapa[cargoNormalizado] || "";
}
*/}
const mapaCampos = {
  detail: "Mensagem do Sistema",
  non_field_errors: "Atenção",
  endereco: "Endereço",
  nome: "Nome",
  documento: "Documento",
  telefone: "Telefone",
  email: "E-mail",
  acesso_sistema: "Acesso ao Sistema",
  cargo: "Cargo",
  usuario: "Usuário",
  username_acesso: "Usuário de acesso",
  alterar_senha_pendente: "Alteração de senha pendente",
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

export default function ColaboradorForm({ onSubmit, defaultValues, modoEdicao = false }) {
  const navigate = useNavigate();
  const [erroServidor, setErroServidor] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    getValues,
    clearErrors,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onBlur",
    defaultValues: {
      nome: "",
      documento: "",
      email: "",
      telefone: "",
      acesso_sistema: false,
      cargo: "",
      endereco: {
        cep: "",
        logradouro: "",
        numero: "",
        complemento: "",
        bairro: "",
        cidade: "",
        estado: "",
      },
    },
  });

  const acessoSistema = watch("acesso_sistema");

  // Normalização dos dados do backend para o form // não normaliza mais
  // carregamento de dados do backend no formulário.
  useEffect(() => {
    if (defaultValues) {
      //const acessoSistemaInicial = Boolean(defaultValues.acesso_sistema);

      reset({
        ...defaultValues,
        //acesso_sistema: acessoSistemaInicial,
        acesso_sistema: Boolean(defaultValues.acesso_sistema),
        //cargo: acessoSistemaInicial
          //? normalizarCargoAcesso(defaultValues.cargo)
          //: defaultValues.cargo || "",
        cargo: defaultValues.cargo || "",
        endereco: {
          ...(defaultValues.endereco || {}),
          complemento: defaultValues.endereco?.complemento || "",
        },
      });
    }
  }, [defaultValues, reset]);

      /*
        endereco: {
          cep: defaultValues.endereco?.cep || "",
          logradouro: defaultValues.endereco?.logradouro  || "",
          numero: defaultValues.endereco?.numero || "",
          complemento: defaultValues.endereco?.complemento || "",
          bairro: defaultValues.endereco?.bairro || "",
          cidade: defaultValues.endereco?.cidade || "",
          estado: defaultValues.endereco?.estado || "",
        },
      */

  // submissão do formulario com normalização de dados do form para o backend
  async function handleFormSubmit(dados) {
    try {
      setErroServidor(null);
      // TESTE: Testar comportamento nativo equivalente ao .trim()
      // em desenvolvimento sqlite e para produção postgreSQL
      const payload = {
        nome: dados.nome?.trim(),
        documento: somenteDigitos(dados.documento),
        email: dados.email?.trim() ? dados.email.trim() : null,
        telefone: somenteDigitos(dados.telefone),
        acesso_sistema: Boolean(dados.acesso_sistema),
        cargo: dados.cargo?.trim(),

        endereco: {
          cep: somenteDigitos(dados.endereco?.cep),
          logradouro: dados.endereco?.logradouro?.trim(),
          numero: dados.endereco?.numero?.trim(),
          complemento: dados.endereco?.complemento?.trim() || null,
          bairro: dados.endereco?.bairro?.trim(),
          cidade: dados.endereco?.cidade?.trim(),
          estado: dados.endereco?.estado?.toUpperCase(),
        },
      };

      const colaboradorSalvo = await onSubmit(payload);
      const idDestino = colaboradorSalvo?.id ?? defaultValues?.id;
      if (!idDestino) throw new Error("Servidor não retornou id do colaborador.");
      navigate(`/colaboradores/${idDestino}`);
    } catch (error) {
      console.error("Erro ao salvar colaborador:", error);

      if (error?.response?.data) {
        setErroServidor(error.response.data);
      } else if (error?.message){
        setErroServidor(error.message);
      } else {
        setErroServidor("Erro inesperado ao salvar colaborador.");
      }
    }
  }

  const mensagensErro = extrairErros(erroServidor);

  const msgCep = errors.endereco?.cep?.message;
  const msgLogradouro = errors.endereco?.logradouro?.message;
  const msgNumero = errors.endereco?.numero?.message;
  const msgComplemento = errors.endereco?.complemento?.message;
  const msgBairro = errors.endereco?.bairro?.message;
  const msgCidade = errors.endereco?.cidade?.message;
  const msgEstado = errors.endereco?.estado?.message;

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      {/* Cabeçalho */}
      <div>
        <h1 className="text-2xl font-bold">
          {modoEdicao ? "Editar colaborador" : "Novo colaborador"}
        </h1>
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
                Não foi possível salvar o colaborador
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
              validate: (nome) => !!nome?.trim() || "Campo obrigatório.",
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
            <span className="text-red-500">* </span>Documento (CPF)
          </label>
          <input
            type="text"
            maxLength={14}
            readOnly={modoEdicao}
            title={modoEdicao ? "O documento não pode ser alterado após o cadastro." : ""}
            {...register("documento", {
              required: "Campo obrigatório.",
              validate: (v) => {
                const n = somenteDigitos(v);
                return cpf.isValid(n) || "CPF inválido.";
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
          <label className="block text-sm font-medium mb-1">
            {acessoSistema && <span className="text-red-500">* </span>}
            E-mail
          </label>
          <input
            type="email"
            maxLength={200}
            {...register("email", {
              validate: (v) => {
                const email = v?.trim();
                const acessoSistemaAtual = getValues("acesso_sistema");

                if (acessoSistemaAtual && !email) {
                  return "E-mail obrigatório para colaborador com acesso ao sistema.";
                }

                return !email || validator.isEmail(email) || "E-mail inválido.";
              },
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

        {/* Acesso ao sistema */}
        <div className="flex items-center gap-2">
          <input
            id="acesso_sistema"
            type="checkbox"
            {...register("acesso_sistema", {
              onChange: (e) => {
                setValue("acesso_sistema", e.target.checked);
                setValue("cargo", "");
                clearErrors("cargo");

                const emailAtual = getValues("email")?.trim();

                if (emailAtual) {
                  trigger("email");
                } else {
                  clearErrors("email");
                }
                //if (!e.target.checked) {
                  //clearErrors("email");
                //}
              },
            })}
            className="w-4 h-4 border border-gray-300 shadow-sm text-sm outline-none cursor-pointer"
          />
          <label htmlFor="acesso_sistema" className="text-sm font-medium text-gray-900 cursor-pointer">
            {modoEdicao
              ? "Colaborador com acesso ao sistema"
              : "Criar usuário para acesso ao sistema"
            }
          </label>
        </div>

        {/* Cargo */}
        <div>
          <label className="block text-sm font-medium mb-1">
            <span className="text-red-500">* </span>Cargo
          </label>

          {acessoSistema ? (
            <select
              {...register("cargo", {
                required: "Campo obrigatório.",
                validate: () => true, // sobreescreve a validação vinda do input, permitindo a seleção dos cargos reservados para o próprio select.
              })}
              className="w-full border border-gray-300 bg-white shadow-sm rounded px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-400"
            >
              <option value="" disabled>Selecione</option>
              <option value="ATENDENTE">Atendente</option>
              <option value="GESTOR">Gestor</option>
              <option value="TECNICO">Técnico</option>
            </select>
          ) : (
            <input
              type="text"
              maxLength={100}
              placeholder={modoEdicao && !defaultValues.acesso_sistema ? defaultValues.cargo : ""}
              //placeholder={modoEdicao && !defaultValues.acesso_sistema ? defaultValues.cargo || "" : ""}
              {...register("cargo", {
                required: "Campo obrigatório.",
                validate: (cargo) => {
                  const cargoOriginal = (cargo || "").trim();

                  if (!cargoOriginal) {
                    return "Campo obrigatório.";
                  }

                  const cargoComparacao = normalizarTextoComparacao(cargoOriginal);

                  if (["ATENDENTE", "GESTOR", "TECNICO"].includes(cargoComparacao)) {
                    return "Cargo reservado para colaboradores com acesso ao sistema.";
                  }

                  return true;

                  //const cargoNormalizado = cargo?.trim().toUpperCase();

                  //if (!cargoNormalizado) {
                    //return "Campo obrigatório.";
                  //}

                  //if (["ATENDENTE", "GESTOR", "TECNICO", "TÉCNICO"].includes(cargoNormalizado)) {
                    //return "Cargo reservado para colaboradores com acesso ao sistema.";
                  //}

                  //return true;
                },
              })}
              className="w-full border border-gray-300 shadow-sm rounded px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-400"
            />
          )}

          {errors.cargo && (
            <p className="text-red-500 text-xs mt-1">
              {errors.cargo.message}
            </p>
          )}
        </div>
      </div>

      {/* Endereço */}
      <div className="border-t border-gray-400 pt-4">
        <h2 className="text-lg font-semibold mb-2">Endereço</h2>

        <div className="border border-gray-300 rounded p-3 bg-white shadow-sm">
          {/* CEP / Logradouro*/}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-2">
            <div>
              <label className="block text-xs font-medium mb-1">
                <span className="text-red-500">* </span>CEP
              </label>
              <input
                type="text"
                maxLength={9}
                {...register("endereco.cep", {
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

            <div>
              <label className="block text-xs font-medium mb-1">
                <span className="text-red-500">* </span>Logradouro
              </label>
              <input
                type="text"
                maxLength={200}
                {...register("endereco.logradouro", {
                  required: "Campo obrigatório.",
                  validate: (logradouro) => !!logradouro?.trim() || "Campo obrigatório.",
                })}
                className="w-full border border-gray-300 shadow-sm rounded px-2 py-1 text-sm outline-none focus:ring-1 focus:ring-gray-400"
              />
		          {msgLogradouro && <p className="text-red-500 text-xs mt-1">{msgLogradouro}</p>}
            </div>
          </div>

          {/* Número / Complemento */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-2">
            <div>
              <label className="block text-xs font-medium mb-1">
                <span className="text-red-500">* </span>Número
              </label>
              <input
                type="text"
                maxLength={10}
                {...register("endereco.numero", {
                  required: "Campo obrigatório.",
                  validate: (numero) => !!numero?.trim() || "Campo obrigatório.",
                })}
                className="w-full border border-gray-300 shadow-sm rounded px-2 py-1 text-sm outline-none focus:ring-1 focus:ring-gray-400"
              />
		          {msgNumero && <p className="text-red-500 text-xs mt-1">{msgNumero}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">
                Complemento
              </label>
              <input
                type="text"
                maxLength={200}
                {...register("endereco.complemento",)}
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
                {...register("endereco.bairro", {
                  required: "Campo obrigatório.",
                  validate: (bairro) => !!bairro?.trim() || "Campo obrigatório.",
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
                {...register("endereco.cidade", {
                  required: "Campo obrigatório.",
                  validate: (cidade) => !!cidade?.trim() || "Campo obrigatório.",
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
                {...register("endereco.estado", {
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
      </div>

      {/* Botões */}
      <div className="flex justify-end gap-2">
          <Link
            to={modoEdicao && defaultValues?.id ? `/colaboradores/${defaultValues.id}` : "/colaboradores"}
            className="px-4 py-2 border border-gray-300 bg-gray-200 text-gray-500 rounded hover:bg-gray-300 transition-colors flex items-center justify-center text-sm font-medium outline-none focus:bg-gray-300 focus:ring-2 focus:ring-gray-200"
          >
            Cancelar
          </Link>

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
  );
}