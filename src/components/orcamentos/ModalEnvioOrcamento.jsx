import React, {
  useEffect,
  useState,
} from "react";

import {
  obterMensagemErroOrcamento,
} from "../../utils/orcamentoAcoes";


/*
 * Na lista de orçamentos, o e-mail do cliente chega depois da abertura do
 * modal: carregandoEmail e erroCarregamentoEmail mostram essa carga na opção
 * E-mail, que só fica disponível quando o e-mail chega.
 */
export default function ModalEnvioOrcamento({
  estaAberto,
  onFechar,
  onConfirmar,
  orcamento = null,
  carregandoEmail = false,
  erroCarregamentoEmail = null,
}) {
  const [
    formaEnvio,
    setFormaEnvio,
  ] = useState("");

  const [
    confirmouEnvioManual,
    setConfirmouEnvioManual,
  ] = useState(false);

  const [
    erro,
    setErro,
  ] = useState(null);

  const [
    submetendo,
    setSubmetendo,
  ] = useState(false);


  useEffect(() => {
    if (!estaAberto) {
      return;
    }


    setFormaEnvio(
      ""
    );

    setConfirmouEnvioManual(
      false
    );

    setErro(
      null
    );

    setSubmetendo(
      false
    );
  }, [
    estaAberto,
    orcamento?.id,
  ]);


  useEffect(() => {
    if (!estaAberto) {
      return;
    }


    function fecharComEscape(
      event
    ) {
      if (
        event.key ===
          "Escape" &&
        !submetendo
      ) {
        onFechar();
      }
    }


    document.addEventListener(
      "keydown",
      fecharComEscape
    );


    return () => {
      document.removeEventListener(
        "keydown",
        fecharComEscape
      );
    };
  }, [
    estaAberto,
    submetendo,
    onFechar,
  ]);


  if (
    !estaAberto ||
    !orcamento
  ) {
    return null;
  }


  const emailCliente =
    orcamento
      ?.cliente_email
      ?.trim() ||
    "";


  const possuiEmail =
    Boolean(
      emailCliente
    );


  const estaVencido =
    Boolean(
      orcamento
        ?.esta_vencido
    );


  const statusValido =
    orcamento?.status ===
    "A_ENVIAR";


  const bloqueado =
    estaVencido ||
    !statusValido;


  const envioEmail =
    formaEnvio ===
    "EMAIL";


  const envioManual =
    formaEnvio ===
    "MANUAL";


  const podeConfirmar =
    !bloqueado &&
    !submetendo &&
    (
      (
        envioEmail &&
        possuiEmail
      ) ||
      (
        envioManual &&
        confirmouEnvioManual
      )
    );


  const textoBotao =
    submetendo
      ? (
          envioEmail
            ? "Enviando..."
            : "Registrando..."
        )
      : (
          envioEmail
            ? "Enviar por e-mail"
            : envioManual
              ? "Registrar envio manual"
              : "Confirmar"
        );


  function selecionarForma(
    novaForma
  ) {
    setFormaEnvio(
      novaForma
    );

    setConfirmouEnvioManual(
      false
    );

    setErro(
      null
    );
  }


  async function confirmar() {
    setErro(
      null
    );


    if (!formaEnvio) {
      setErro(
        "Selecione a forma de envio."
      );

      return;
    }


    if (
      envioEmail &&
      !possuiEmail
    ) {
      setErro(
        "O orçamento não possui e-mail do cliente disponível para envio."
      );

      return;
    }


    if (
      envioManual &&
      !confirmouEnvioManual
    ) {
      setErro(
        "Confirme que a proposta já foi enviada ao cliente por um meio externo."
      );

      return;
    }


    if (estaVencido) {
      setErro(
        "O orçamento está vencido e não pode ter o envio registrado."
      );

      return;
    }


    try {
      setSubmetendo(
        true
      );


      await onConfirmar({
        forma_envio:
          formaEnvio,
      });


      onFechar();
    } catch (error) {
      console.error(
        "Erro ao processar envio do orçamento:",
        error
      );


      setErro(
        obterMensagemErroOrcamento(
          error,
          envioEmail
            ? "Não foi possível enviar o orçamento por e-mail."
            : "Não foi possível registrar o envio manual."
        )
      );
    } finally {
      setSubmetendo(
        false
      );
    }
  }


  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (
          event.target ===
            event.currentTarget &&
          !submetendo
        ) {
          onFechar();
        }
      }}
    >
      <div className="w-full max-w-xl max-h-[90vh] md:ml-64 bg-white rounded-lg shadow-xl overflow-y-auto">
        <div className="p-5">
          {/* Cabeçalho */}
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                Envio do orçamento
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                Orçamento Nº{" "}
                {orcamento.id}
              </p>
            </div>


            <button
              type="button"
              onClick={
                onFechar
              }
              disabled={
                submetendo
              }
              title="Fechar"
              className="p-1 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors focus:outline-none focus:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="size-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                />
              </svg>
            </button>
          </div>


          {/* Orçamento vencido */}
          {estaVencido && (
            <div className="mb-4 bg-red-50 border-l-4 border-red-500 p-3 rounded">
              <p className="text-sm font-medium text-red-700">
                Este orçamento está vencido e não pode ser enviado ou ter o envio registrado.
              </p>
            </div>
          )}


          {/* Forma de envio */}
          <div>
            <span className="block text-sm font-medium text-gray-700 mb-2">
              <span className="text-red-500">
                *{" "}
              </span>

              Forma de envio
            </span>


            <div className="space-y-3">
              {/* EMAIL */}
              <label
                className={`block border rounded-lg p-4 transition-colors ${
                  envioEmail
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-300 bg-white"
                } ${
                  !possuiEmail ||
                  bloqueado ||
                  submetendo
                    ? "opacity-60 cursor-not-allowed"
                    : "cursor-pointer hover:bg-gray-50"
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="forma_envio"
                    value="EMAIL"
                    checked={
                      envioEmail
                    }
                    disabled={
                      !possuiEmail ||
                      bloqueado ||
                      submetendo
                    }
                    onChange={() =>
                      selecionarForma(
                        "EMAIL"
                      )
                    }
                    className="mt-1"
                  />


                  <div className="min-w-0">
                    <span className="block text-sm font-semibold text-gray-800">
                      E-mail
                    </span>

                    {carregandoEmail ? (
                      <p className="text-sm text-gray-600 mt-1">
                        Carregando o e-mail do cliente...
                      </p>
                    ) : erroCarregamentoEmail ? (
                      <p className="text-sm text-red-600 mt-1">
                        {erroCarregamentoEmail}
                      </p>
                    ) : possuiEmail ? (
                      <>
                        <p className="text-sm text-gray-600 mt-1">
                          O sistema enviará a proposta comercial em PDF para:
                        </p>

                        <p className="text-sm font-medium text-gray-800 break-all mt-1">
                          {
                            emailCliente
                          }
                        </p>
                      </>
                    ) : (
                      <p className="text-sm text-red-600 mt-1">
                        O orçamento não possui e-mail do cliente disponível para envio.
                      </p>
                    )}
                  </div>
                </div>
              </label>


              {/* MANUAL */}
              <label
                className={`block border rounded-lg p-4 transition-colors ${
                  envioManual
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-300 bg-white"
                } ${
                  bloqueado ||
                  submetendo
                    ? "opacity-60 cursor-not-allowed"
                    : "cursor-pointer hover:bg-gray-50"
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="forma_envio"
                    value="MANUAL"
                    checked={
                      envioManual
                    }
                    disabled={
                      bloqueado ||
                      submetendo
                    }
                    onChange={() =>
                      selecionarForma(
                        "MANUAL"
                      )
                    }
                    className="mt-1"
                  />


                  <div>
                    <span className="block text-sm font-semibold text-gray-800">
                      Manual
                    </span>

                    <p className="text-sm text-gray-600 mt-1">
                      Use esta opção quando a proposta já tiver sido enviada ao cliente por um meio externo, como WhatsApp, entrega presencial ou outro canal.
                    </p>
                  </div>
                </div>
              </label>
            </div>
          </div>


          {/* Confirmação manual */}
          {envioManual && (
            <label className="flex items-start gap-3 mt-4 p-3 bg-gray-50 border border-gray-300 rounded-lg cursor-pointer">
              <input
                type="checkbox"
                checked={
                  confirmouEnvioManual
                }
                disabled={
                  submetendo
                }
                onChange={(event) => {
                  setConfirmouEnvioManual(
                    event.target.checked
                  );

                  setErro(
                    null
                  );
                }}
                className="mt-1"
              />

              <span className="text-sm text-gray-700">
                Confirmo que a proposta já foi enviada ao cliente por um meio externo.
              </span>
            </label>
          )}


          {/* Erro */}
          {erro && (
            <div className="mt-4 bg-red-50 border-l-4 border-red-500 p-3 rounded">
              <p className="text-sm font-medium text-red-700">
                {erro}
              </p>
            </div>
          )}


          {/* Rodapé */}
          <div className="flex justify-end gap-2 mt-5 pt-4 border-t border-gray-300">
            <button
              type="button"
              onClick={
                onFechar
              }
              disabled={
                submetendo
              }
              className="px-4 py-2 border border-gray-300 bg-gray-200 text-gray-600 rounded hover:bg-gray-300 transition-colors text-sm font-medium outline-none focus:bg-gray-300 focus:ring-2 focus:ring-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancelar
            </button>

            <button
              type="button"
              onClick={
                confirmar
              }
              disabled={
                !podeConfirmar
              }
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium outline-none focus:bg-blue-700 focus:ring-2 focus:ring-blue-500"
            >
              {textoBotao}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}