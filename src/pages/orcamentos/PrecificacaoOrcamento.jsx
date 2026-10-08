import React, {
  useEffect,
  useState,
} from "react";

import {
  Link,
  useLocation,
  useParams,
} from "react-router-dom";

import PrecificacaoForm
  from "../../components/orcamentos/PrecificacaoForm";

import {
  buscarOrcamento,
  concluirPrecificacao,
} from "../../api/orcamentos";

import {
  listarServicos,
} from "../../api/servicos";


export default function PrecificacaoOrcamento() {
  const {
    id,
  } = useParams();

  const location =
    useLocation();


  const voltarPara =
    location.state
      ?.voltarPara ||
    `/orcamentos/${id}`;


  const [
    orcamento,
    setOrcamento,
  ] = useState(null);

  const [
    servicos,
    setServicos,
  ] = useState([]);

  const [
    carregando,
    setCarregando,
  ] = useState(true);

  const [
    erro,
    setErro,
  ] = useState(null);


  useEffect(() => {
    let montado = true;


    async function carregar() {
      if (!id) {
        setErro(
          "ID inválido ou não fornecido."
        );

        setCarregando(
          false
        );

        return;
      }


      try {
        setErro(
          null
        );

        setCarregando(
          true
        );


        const [
          dadosOrcamento,
          dadosServicos,
        ] = await Promise.all([
          buscarOrcamento(
            id
          ),

          listarServicos(),
        ]);


        if (!montado) {
          return;
        }


        if (
          dadosOrcamento?.status !==
          "PRECIFICACAO"
        ) {
          setErro(
            "O orçamento não está na etapa de precificação."
          );

          setOrcamento(
            null
          );

          return;
        }


        setOrcamento(
          dadosOrcamento
        );

        setServicos(
          Array.isArray(
            dadosServicos
          )
            ? dadosServicos
            : []
        );
      } catch (error) {
        console.error(
          "Erro ao carregar orçamento para precificação:",
          error
        );


        if (montado) {
          setErro(
            "Não foi possível carregar os dados necessários para a precificação."
          );
        }
      } finally {
        if (montado) {
          setCarregando(
            false
          );
        }
      }
    }


    carregar();


    return () => {
      montado = false;
    };
  }, [
    id,
  ]);


  const onSubmitPrecificacao = (
    payload
  ) =>
    concluirPrecificacao(
      id,
      payload
    );


  if (carregando) {
    return (
      <div className="max-w-4xl mx-auto p-8 bg-gray-50 border border-gray-300 shadow-xl rounded-lg mt-6 text-center">
        <p className="text-gray-500 text-sm font-bold">
          Carregando precificação...
        </p>
      </div>
    );
  }


  if (
    erro ||
    !orcamento
  ) {
    const mensagem =
      erro ||
      "Orçamento não encontrado.";

    return (
      <div className="max-w-4xl mx-auto p-4 bg-gray-50 border border-gray-300 shadow-xl rounded-lg mt-6">
        <div className="flex gap-3">
          <Link
            to={
              voltarPara
            }
            title="Voltar"
            className="inline-flex p-2 mt-2 text-gray-500 bg-gray-100 hover:text-gray-800 hover:bg-gray-200 rounded-full transition-colors focus:bg-gray-200 justify-center items-center"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="size-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"
              />
            </svg>
          </Link>
        </div>


        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md shadow-sm mt-2 mb-6">
          <p className="text-sm font-bold text-red-800">
            {mensagem}
          </p>
        </div>
      </div>
    );
  }


  return (
    <div className="max-w-4xl mx-auto p-4 bg-white border border-gray-300 shadow-xl rounded-lg mt-6">
      <PrecificacaoForm
        onSubmit={
          onSubmitPrecificacao
        }
        defaultValues={
          orcamento
        }
        servicos={
          servicos
        }
        voltarPara={
          voltarPara
        }
      />
    </div>
  );
}