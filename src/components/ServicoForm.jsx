import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import {
  TIPO_PRECO_SERVICO,
  TIPO_PRECO_SERVICO_LABEL,
  UNIDADE_MEDIDA_SERVICO,
  UNIDADE_MEDIDA_SERVICO_LABEL,
} from "../constants/servicos";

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

function normalizarPreco(preco) {
  const texto = String(preco ?? "").trim();

  if (!texto) return null;

  const temVirgula = texto.includes(",");
  const temPonto = texto.includes(".");

  if (temVirgula && temPonto) {
    return texto.replace(/\./g, "").replace(",", ".");
  }

  if (temVirgula && !temPonto) {
    return texto.replace(",", ".");
  }

  if (temPonto && !temVirgula) {
    const partes = texto.split(".");
    const ultimosDigitos = partes[partes.length - 1];

    if (ultimosDigitos.length === 3) {
      return texto.replace(/\./g, "");
    }

    return texto;
  }

  return texto;
}

function formatarPrecoForm(preco) {
  if (
    preco === null ||
    preco === undefined ||
    preco === "" 
  ) {
    return "";
  }

  const numero = Number(preco);

  if (Number.isNaN(numero)) return "";

  return numero.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

const mapaCampos = {
  detail: "Mensagem do Sistema",
  non_field_errors: "Atenção",
  nome: "Nome",
  descricao: "Descrição",
  tipo_preco: "Tipo de preço",
  preco: "Preço",
  unidade_medida: "Unidade de medida",
};

export default function ServicoForm({ onSubmit, defaultValues, modoEdicao = false }) {
  const navigate = useNavigate();
  const [erroServidor, setErroServidor] = useState(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onBlur",
    defaultValues: {
      nome: "",
      descricao: "",
      tipo_preco: TIPO_PRECO_SERVICO.FIXO,
      preco: "",
      unidade_medida: "",
    },
  });

  const tipoPreco = watch("tipo_preco");
  const precoFixo = tipoPreco === TIPO_PRECO_SERVICO.FIXO;

  useEffect(() => {
    if (defaultValues) {
      const tipoPrecoInicial = defaultValues.tipo_preco || TIPO_PRECO_SERVICO.FIXO;

      reset({
        ...defaultValues,
        nome: defaultValues.nome || "",
        descricao: defaultValues.descricao || "",
        tipo_preco: tipoPrecoInicial,
        preco: tipoPrecoInicial === TIPO_PRECO_SERVICO.FIXO
          ? formatarPrecoForm(defaultValues.preco)
          : "",
        unidade_medida: tipoPrecoInicial === TIPO_PRECO_SERVICO.FIXO
          ? defaultValues.unidade_medida || ""
          : "",
      });
    }
  }, [defaultValues, reset]);

  async function handleFormSubmit(dados) {
    try {
      setErroServidor(null);

      const precoNormalizado = normalizarPreco(dados.preco);

      const payload = {
        nome: dados.nome?.trim(),
        descricao: dados.descricao?.trim() || "",
        tipo_preco: dados.tipo_preco,
        preco: dados.tipo_preco === TIPO_PRECO_SERVICO.FIXO
          ? precoNormalizado
          : null,
        unidade_medida: dados.tipo_preco === TIPO_PRECO_SERVICO.FIXO
          ? dados.unidade_medida
          : null,
      };

      const servicoSalvo = await onSubmit(payload);
      const idDestino = servicoSalvo?.id ?? defaultValues?.id;
      if (!idDestino) throw new Error("Servidor não retornou id do serviço.");
      navigate(`/servicos/${idDestino}`);
    } catch (error) {
      console.error("Erro ao salvar serviço:", error);

      if (error?.response?.data) {
        setErroServidor(error.response.data);
      } else if (error?.message){
        setErroServidor(error.message);
      } else {
        setErroServidor("Erro inesperado ao salvar serviço.");
      }
    }
  }

  const mensagensErro = extrairErros(erroServidor);

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">
          {modoEdicao ? "Editar serviço" : "Novo serviço"}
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
                Não foi possível salvar o serviço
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

      <div className="space-y-4">
        {/* Nome do serviço */}
        <div>
          <label className="block text-sm font-medium mb-1">
            <span className="text-red-500">* </span>Nome
          </label>
          <input
            type="text"
            maxLength={200}
            {...register("nome", {
              required: "Campo obrigatório.",
              validate: (v) => !!v?.trim() || "Campo obrigatório.",
            })}
            className="w-full border border-gray-300 shadow-sm rounded px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-400"
          />
          {errors.nome && (
            <p className="text-red-500 text-xs mt-1">
              {errors.nome.message}
            </p>
          )}
        </div>

        {/* Descrição do serviço */}
        <div>
          <label className="block text-sm font-medium mb-1">
            Descrição
          </label>
          <textarea
            rows="5"
            maxLength={500}
            {...register("descricao")}
            className="w-full border border-gray-300 shadow-sm rounded px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-400"
          />
          {errors.descricao && (
            <p className="text-red-500 text-xs mt-1">
              {errors.descricao.message}
            </p>
          )}
        </div>

        {/* Tipo de preço */}
        <div>
          <label className="block text-sm font-medium mb-2">
            <span className="text-red-500">* </span>Tipo de preço
          </label>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value={TIPO_PRECO_SERVICO.FIXO}
                {...register("tipo_preco")}
                className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300 cursor-pointer"
              />
              <span className="text-sm font-medium text-gray-700">{TIPO_PRECO_SERVICO_LABEL.FIXO}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value={TIPO_PRECO_SERVICO.AVALIACAO}
                {...register("tipo_preco", {
                  onChange: () => {
                    setValue("preco", "");
                    setValue("unidade_medida", "");
                    clearErrors(["preco", "unidade_medida"]);
                  }
                })}
                className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300 cursor-pointer"
              />
              <span className="text-sm font-medium text-gray-700">{TIPO_PRECO_SERVICO_LABEL.AVALIACAO}</span>
            </label>
          </div>
        </div>

        {/* Valor e unidade de medida */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
          <div>
            <label className="block text-sm font-medium mb-1">
              {precoFixo && <span className="text-red-500">* </span>}
              Preço (R$)
            </label>
            <input
              type="text"
              placeholder="0,00"
              maxLength={12}
              disabled={!precoFixo}
              title={!precoFixo ? "Preço não é definido para avaliação." : ""}
              {...register("preco", {
                validate: (v) => {
                  if (!precoFixo) return true;

                  const precoNormalizado = normalizarPreco(v);
                  const precoNumerico = Number(precoNormalizado);

                  if (!precoNormalizado) return "Campo obrigatório.";
                  if (Number.isNaN(precoNumerico)) return "Preço inválido.";
                  if (precoNumerico <= 0) return "Preço deve ser maior que zero.";
                  if (precoNumerico > 9999999.99) return "Preço deve ser menor ou igual a R$ 9.999.999,99.";

                  const casasDecimais = precoNormalizado.split(".")[1];

                  if (casasDecimais && casasDecimais.length > 2) {
                    return "Preço deve ter no máximo 2 casas decimais.";
                  }

                  return true;
                }
              })}
              className={`w-full border border-gray-300 shadow-sm rounded px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-400 ${
                !precoFixo ? "bg-gray-50 text-gray-500 cursor-not-allowed" : ""
              }`}
            />
            {errors.preco && (
              <p className="text-red-500 text-xs mt-1">
                {errors.preco.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              {precoFixo && <span className="text-red-500">* </span>}
              Unidade de medida
            </label>
            <select
              disabled={!precoFixo}
              title={!precoFixo ? "Unidade de medida não é definida para avaliação." : ""}
              {...register("unidade_medida", {
                validate: (v) => {
                  if (!precoFixo) return true;
                  if(!v) return "Campo obrigatório.";
                  return true;
                },
              })}
              className={`w-full border border-gray-300 shadow-sm rounded px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-400 ${
                !precoFixo ? "bg-gray-50 text-gray-500 cursor-not-allowed" : ""
              }`}
            >
              <option value="" disabled>Selecione</option>
              {Object.values(UNIDADE_MEDIDA_SERVICO).map((unidade) => (
                <option
                  key={unidade}
                  value={unidade}
                >
                  {UNIDADE_MEDIDA_SERVICO_LABEL[unidade]}
                </option>
              ))}
            </select>
            {errors.unidade_medida && (
              <p className="text-red-500 text-xs mt-1">
                {errors.unidade_medida.message}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Botões */}
      <div className="flex justify-end gap-2">
        <Link
          to={modoEdicao && defaultValues?.id ? `/servicos/${defaultValues.id}` : "/servicos"}
          className="px-4 py-2 border border-gray-300 bg-gray-200 text-gray-500 rounded hover:bg-gray-300 transition-colors flex items-center justify-center text-sm font-medium outline-none focus:bg-gray-300 focus:ring-2 focus:ring-gray-200"
        >
          Voltar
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