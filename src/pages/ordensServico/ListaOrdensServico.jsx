import React, { useEffect, useMemo, useRef, useState } from "react";

import { useAuth } from "../../contexts/AuthContext";
import { listarOrdensServico } from "../../api/ordensServico";
import CaixaMensagem from "../../components/comum/CaixaMensagem";
import TabelaOrdensServico from "../../components/ordensServico/TabelaOrdensServico";
import ModaisAcaoOrdemServico from "../../components/ordensServico/ModaisAcaoOrdemServico";
import {
  MENSAGEM_ORDEM_SERVICO_FORA_DO_ACESSO,
  STATUS_EM_ABERTO,
  STATUS_ENCERRADOS,
  STATUS_ORDEM_SERVICO_LABEL,
} from "../../constants/ordensServico";
import { normalizarTextoComparacao } from "../../utils/formatacao";
import { ehNaoEncontrado } from "../../utils/mensagensErro";

const MENSAGEM_ERRO_CARREGAMENTO =
  "Não foi possível carregar a lista de ordens de serviço.";

const MENSAGEM_ERRO_RECARGA =
  "A operação foi concluída, mas não foi possível atualizar a lista. Atualize a página.";

/*
 * O filtro abre em "Em aberto". Depois vêm os status, um a um, as
 * encerradas (concluídas e canceladas) e todas.
 */
const OPCOES_FILTRO = [
  { valor: "EM_ABERTO", rotulo: "Em aberto" },
  ...Object.entries(STATUS_ORDEM_SERVICO_LABEL).map(([valor, rotulo]) => ({
    valor,
    rotulo,
  })),
  { valor: "ENCERRADAS", rotulo: "Encerradas" },
  { valor: "TODAS", rotulo: "Todas" },
];

function correspondeAoFiltro(ordemServico, filtro) {
  if (filtro === "TODAS") {
    return true;
  }

  if (filtro === "EM_ABERTO") {
    return STATUS_EM_ABERTO.includes(ordemServico.status);
  }

  if (filtro === "ENCERRADAS") {
    return STATUS_ENCERRADOS.includes(ordemServico.status);
  }

  return ordemServico.status === filtro;
}

export default function ListaOrdensServico() {
  const { usuario } = useAuth();

  const [ordensServico, setOrdensServico] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erroCarregamento, setErroCarregamento] = useState(null);
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("EM_ABERTO");
  const [acaoAberta, setAcaoAberta] = useState(null);
  const [erroAcao, setErroAcao] = useState(null);
  const [sucessoAcao, setSucessoAcao] = useState(null);
  const [recarregarAoFechar, setRecarregarAoFechar] = useState(false);

  const mensagensRef = useRef(null);

  /*
   * O estado só muda quando a resposta chega. Se a tela for fechada
   * antes disso, a resposta é descartada.
   */
  useEffect(() => {
    let ativo = true;

    listarOrdensServico()
      .then((dados) => {
        if (ativo) {
          setOrdensServico(Array.isArray(dados) ? dados : []);
        }
      })
      .catch((error) => {
        console.error("Erro ao buscar ordens de serviço:", error);

        if (ativo) {
          setErroCarregamento(MENSAGEM_ERRO_CARREGAMENTO);
        }
      })
      .finally(() => {
        if (ativo) {
          setCarregando(false);
        }
      });

    return () => {
      ativo = false;
    };
  }, []);

  /*
   * Quem agiu num cartão no fim da lista, no celular, não veria a
   * mensagem no topo.
   */
  useEffect(() => {
    if (sucessoAcao || erroAcao) {
      mensagensRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [sucessoAcao, erroAcao]);

  /*
   * Depois de uma ação, a lista inteira é buscada de novo, sem voltar a
   * "Carregando": a ação muda o status e pode mudar a ordem da API. O
   * filtro, a busca e a rolagem continuam como estavam.
   */
  async function recarregarLista(aposSucesso) {
    try {
      const dados = await listarOrdensServico();

      setOrdensServico(Array.isArray(dados) ? dados : []);

      return true;
    } catch (error) {
      console.error("Erro ao atualizar a lista de ordens de serviço:", error);

      if (aposSucesso) {
        setErroAcao(MENSAGEM_ERRO_RECARGA);
      }

      return false;
    }
  }

  /*
   * No erro, o modal mostra a mensagem, e a lista é atualizada quando ele
   * fecha, porque outro usuário pode ter mudado a ordem de serviço.
   */
  async function executarAcao(chamada) {
    setErroAcao(null);
    setSucessoAcao(null);

    let resposta;

    try {
      resposta = await chamada();
    } catch (error) {
      setRecarregarAoFechar(true);

      /*
       * Os modais mostram o texto de um erro comum: assim, o 404 aparece
       * como o aviso em português, e não com o texto da API.
       */
      throw ehNaoEncontrado(error)
        ? new Error(MENSAGEM_ORDEM_SERVICO_FORA_DO_ACESSO)
        : error;
    }

    setRecarregarAoFechar(false);

    if (await recarregarLista(true)) {
      setSucessoAcao(resposta?.detail || null);
    }

    return resposta;
  }

  function abrirAcao(ordemServico, tipo) {
    setErroAcao(null);
    setSucessoAcao(null);
    setAcaoAberta({ tipo, ordemServico });
  }

  function fecharAcao() {
    setAcaoAberta(null);

    if (recarregarAoFechar) {
      setRecarregarAoFechar(false);
      recarregarLista(false);
    }
  }

  /*
   * A ordem é a da API: as em aberto primeiro, na ordem de atendimento.
   * O filtro e a busca só escolhem quais aparecem.
   */
  const ordensFiltradas = useMemo(() => {
    const termo = normalizarTextoComparacao(busca);

    return ordensServico.filter((ordemServico) => {
      const correspondeBusca =
        !termo ||
        String(ordemServico.id).includes(termo) ||
        normalizarTextoComparacao(ordemServico.cliente_nome).includes(termo) ||
        normalizarTextoComparacao(
          ordemServico.tecnico_responsavel_nome,
        ).includes(termo);

      return (
        correspondeBusca && correspondeAoFiltro(ordemServico, filtroStatus)
      );
    });
  }, [ordensServico, busca, filtroStatus]);

  return (
    <div className="space-y-4">
      <ModaisAcaoOrdemServico
        acao={acaoAberta?.tipo}
        ordemServico={acaoAberta?.ordemServico}
        onFechar={fecharAcao}
        executarAcao={executarAcao}
      />

      <h1 className="text-2xl font-bold mb-2">Ordens de serviço</h1>

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative w-full sm:w-72">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="ml-2 absolute left-1 top-1/2 -translate-y-1/2 size-5 text-blue-400 pointer-events-none"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
            />
          </svg>

          <input
            type="text"
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            placeholder="Buscar por Nº, cliente ou técnico"
            aria-label="Buscar por número, cliente ou técnico"
            className="w-full border border-blue-600 rounded-full pl-8 pr-4 py-2 text-sm transition-all focus:outline-none focus:ring-1 focus:border-blue-500 focus:ring-blue-500"
          />
        </div>

        <div className="relative w-full sm:w-56">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="ml-2 absolute left-1 top-1/2 -translate-y-1/2 size-5 text-blue-400 pointer-events-none"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z"
            />
          </svg>

          <select
            value={filtroStatus}
            onChange={(event) => setFiltroStatus(event.target.value)}
            aria-label="Filtrar por status"
            className="w-full border border-blue-600 rounded-full pl-8 pr-4 py-2 text-sm text-gray-500 transition-all focus:outline-none focus:ring-1 focus:border-blue-500 focus:ring-blue-500"
          >
            {OPCOES_FILTRO.map((opcao) => (
              <option key={opcao.valor} value={opcao.valor}>
                {opcao.rotulo}
              </option>
            ))}
          </select>
        </div>
      </div>

      {(erroAcao || sucessoAcao) && (
        <div ref={mensagensRef} className="space-y-2">
          {erroAcao && <CaixaMensagem>{erroAcao}</CaixaMensagem>}

          {sucessoAcao && (
            <CaixaMensagem
              tipo="sucesso"
              onFechar={() => setSucessoAcao(null)}
            >
              {sucessoAcao}
            </CaixaMensagem>
          )}
        </div>
      )}

      {/*
       * Quando a carga falha, só a mensagem aparece: sem "nenhuma
       * encontrada" e sem o total, que dariam a lista como vazia.
       */}
      {erroCarregamento ? (
        <CaixaMensagem titulo={erroCarregamento} />
      ) : carregando ? (
        <p className="flex items-center justify-center mt-8 text-gray-500 text-sm font-bold">
          Carregando ordens de serviço...
        </p>
      ) : ordensFiltradas.length === 0 ? (
        <div className="text-sm text-gray-600">
          Nenhuma ordem de serviço encontrada.
        </div>
      ) : (
        <TabelaOrdensServico
          ordensServico={ordensFiltradas}
          usuario={usuario}
          onAcao={abrirAcao}
        />
      )}

      {!carregando && !erroCarregamento && (
        <p className="text-xs text-gray-500">
          Total: {ordensFiltradas.length} ordem(ns) de serviço
        </p>
      )}
    </div>
  );
}
