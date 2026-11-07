import React, { useEffect, useState } from "react";

import { buscarMeuPerfil } from "../api/colaboradores";
import Campo from "../components/comum/Campo";
import CaixaMensagem from "../components/comum/CaixaMensagem";
import { CARGO_COLABORADOR_LABEL } from "../constants/colaboradores";
import {
  formatarCep,
  formatarData,
  formatarDocumento,
  formatarTelefone,
} from "../utils/formatacao";
import { obterMensagemErro } from "../utils/mensagensErro";

/*
 * Os dados do usuário logado, só para leitura, na mesma estrutura do
 * detalhe do colaborador. Quem não tem colaborador, como o superusuário, vê
 * só o nome e o e-mail.
 */
export default function MeuPerfil() {
  const [resultado, setResultado] = useState(null);

  useEffect(() => {
    let ativo = true;

    buscarMeuPerfil()
      .then((perfil) => {
        if (ativo) {
          setResultado({ perfil, erro: null });
        }
      })
      .catch((error) => {
        console.error("Erro ao carregar o meu perfil:", error);

        if (ativo) {
          setResultado({ perfil: null, erro: obterMensagemErro(error, "") });
        }
      });

    return () => {
      ativo = false;
    };
  }, []);

  if (!resultado) {
    return (
      <div className="max-w-4xl mx-auto p-8 bg-gray-50 border border-gray-300 shadow-xl rounded-lg mt-6 text-center">
        <p className="text-gray-500 text-sm font-bold">
          Carregando seu perfil...
        </p>
      </div>
    );
  }

  if (!resultado.perfil) {
    return (
      <div className="max-w-4xl mx-auto p-4 bg-gray-50 border border-gray-300 shadow-xl rounded-lg mt-6">
        <CaixaMensagem titulo="Não foi possível carregar o seu perfil.">
          {resultado.erro}
        </CaixaMensagem>
      </div>
    );
  }

  const { perfil } = resultado;
  const colaborador = perfil.colaborador;
  const endereco = colaborador?.endereco;

  return (
    <div className="max-w-4xl mx-auto bg-white border border-gray-300 shadow-xl rounded-lg mt-6 overflow-hidden">
      <div className="p-6 border-b border-gray-300 bg-gray-50">
        <h1 className="text-2xl font-bold text-gray-800">
          {colaborador?.nome || perfil.nome || "-"}
        </h1>
      </div>

      <div className="p-6 space-y-8">
        {colaborador ? (
          <>
            <section>
              <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
                Dados pessoais
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
                <Campo rotulo="CPF">
                  {formatarDocumento(colaborador.documento)}
                </Campo>

                <Campo rotulo="Telefone">
                  {formatarTelefone(colaborador.telefone)}
                </Campo>

                <Campo rotulo="E-mail" classeValor="break-all">
                  {colaborador.email || "-"}
                </Campo>
              </div>
            </section>

            <section>
              <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
                Acesso ao sistema
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
                <Campo rotulo="Perfil de acesso">
                  {CARGO_COLABORADOR_LABEL[colaborador.cargo] ||
                    colaborador.cargo ||
                    "-"}
                </Campo>

                <Campo rotulo="Data de cadastro">
                  {formatarData(colaborador.data_cadastro)}
                </Campo>
              </div>
            </section>

            <section>
              <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
                Endereço
              </h2>

              {endereco ? (
                <div className="w-full max-w-96 border border-gray-400 rounded-lg p-4 bg-gray-50 shadow-sm shadow-blue-100">
                  <div className="text-sm space-y-1 mt-1 break-words">
                    <p className="font-medium text-gray-800">
                      {endereco.logradouro}, {endereco.numero}
                    </p>

                    <p className="text-gray-500 text-xs">
                      Complemento: {endereco.complemento || "-"}
                    </p>

                    <p className="text-gray-600">
                      {endereco.bairro} - {endereco.cidade}/{endereco.estado}
                    </p>

                    <p className="text-gray-500 text-xs font-mono mt-2">
                      CEP: {formatarCep(endereco.cep)}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-gray-500 italic">
                  Nenhum endereço encontrado.
                </p>
              )}
            </section>
          </>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
              <Campo rotulo="E-mail" classeValor="break-all">
                {perfil.email || "-"}
              </Campo>
            </div>

            <p className="text-sm text-gray-500 italic">
              Este usuário não tem colaborador vinculado.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
