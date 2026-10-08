import React, {
  useEffect,
  useState,
} from "react";

import {
  useParams,
  Link,
  useLocation,
} from "react-router-dom";

import OrcamentoForm
  from "../../components/orcamentos/OrcamentoForm";

import {
  buscarOrcamento,
  atualizarOrcamentoRascunho,
} from "../../api/orcamentos";


export default function EditarRascunhoOrcamento() {
  const {
    id,
  } = useParams();

  const location = useLocation();

  const voltarPara = location.state?.voltarPara || `/orcamentos/${id}`;

  const [
    orcamento,
    setOrcamento,
  ] = useState(null);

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


        const dados =
          await buscarOrcamento(
            id
          );


        if (!montado) {
          return;
        }


        /*
         * Esta página representa
         * exclusivamente a ação da
         * etapa RASCUNHO.
         *
         * O backend também protege essa
         * regra no PATCH, mas fazemos a
         * verificação aqui para evitar
         * apresentar um formulário que
         * não poderá ser salvo.
         */
        if (
          dados?.status !==
          "RASCUNHO"
        ) {
          setErro(
            "Somente orçamentos em rascunho podem ser editados."
          );

          setOrcamento(
            null
          );

          return;
        }


        setOrcamento(
          dados
        );
      } catch (error) {
        console.error(
          "Erro ao buscar orçamento:",
          error
        );

        if (montado) {
          setErro(
            "Não foi possível carregar os dados do orçamento."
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


  const onSubmitEditar = (
    payload
  ) =>
    atualizarOrcamentoRascunho(
      id,
      payload
    );


  if (carregando) {
    return (
      <div className="max-w-4xl mx-auto p-8 bg-gray-50 border border-gray-300 shadow-xl rounded-lg mt-6 text-center">
        <p className="text-gray-500 text-sm font-bold">
          Carregando orçamento...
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
            to="/orcamentos"
            title="Voltar à lista"
            className="inline-flex p-2 mt-2 text-gray-500 bg-gray-100 hover:text-gray-800 hover:bg-gray-200 rounded-full transition-colors focus:bg-gray-200 justify-center items-center"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.0}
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
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="size-6 text-red-600 mt-0.5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
                />
              </svg>
            </div>


            <div className="ml-3">
              <p className="mt-1 text-sm font-bold text-red-800">
                {mensagem}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }


  return (
    <div className="max-w-4xl mx-auto p-4 bg-white border border-gray-300 shadow-xl rounded-lg mt-6">
      <OrcamentoForm
        onSubmit={
          onSubmitEditar
        }
        defaultValues={
          orcamento
        }
        modoEdicao={
          true
        }
        voltarPara={
          voltarPara
        }
      />
    </div>
  );
}