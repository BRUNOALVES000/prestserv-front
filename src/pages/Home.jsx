import React, { useEffect, useState } from "react";

import { buscarPainelInicio } from "../api/inicio";
import CaixaMensagem from "../components/comum/CaixaMensagem";
import PainelGeral from "../components/inicio/PainelGeral";
import PainelTecnico from "../components/inicio/PainelTecnico";
import { formatarData } from "../utils/formatacao";
import { obterMensagemErro } from "../utils/mensagensErro";

/*
 * O painel do Início, buscado uma vez ao abrir a tela. A API escolhe o
 * painel pelo que o usuário vê, e a tela segue o painel da resposta.
 */
export default function Home() {
  const [resultado, setResultado] = useState(null);

  useEffect(() => {
    let ativo = true;

    buscarPainelInicio()
      .then((dados) => {
        if (ativo) {
          setResultado({ dados, erro: null });
        }
      })
      .catch((error) => {
        console.error("Erro ao carregar o painel do Início:", error);

        if (ativo) {
          setResultado({ dados: null, erro: error });
        }
      });

    return () => {
      ativo = false;
    };
  }, []);

  const titulo = <h1 className="text-2xl font-bold mb-2">Início</h1>;

  if (!resultado) {
    return (
      <div className="space-y-6">
        {titulo}

        <p className="flex items-center justify-center mt-8 text-gray-500 text-sm font-bold">
          Carregando o painel...
        </p>
      </div>
    );
  }

  if (!resultado.dados) {
    return (
      <div className="space-y-6">
        {titulo}

        <CaixaMensagem titulo="Não foi possível carregar o painel.">
          {obterMensagemErro(resultado.erro, "")}
        </CaixaMensagem>
      </div>
    );
  }

  const { dados } = resultado;

  return (
    <div className="space-y-6">
      <div>
        {titulo}

        <p className="text-sm text-gray-500">
          Situação em {formatarData(dados.hoje)}.
        </p>
      </div>

      {dados.painel === "GERAL" ? (
        <PainelGeral dados={dados} />
      ) : (
        <PainelTecnico dados={dados} />
      )}
    </div>
  );
}
