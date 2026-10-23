import React, { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import Campo from "../comum/Campo";
import CaixaMensagem from "../comum/CaixaMensagem";
import {
  buscarConclusaoOrdemServico,
  salvarConclusaoOrdemServico,
} from "../../api/ordensServico";
import { formatarDataHora } from "../../utils/formatacao";
import { obterMensagemErroOrdemServico } from "../../utils/ordemServicoAcoes";

const CLASSE_CAMPO =
  "w-full border border-gray-300 rounded px-3 py-2 text-sm resize-y focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed";

const CLASSE_ROTULO = "block text-sm font-medium text-gray-700 mb-1";

function valoresDoFormulario(conclusao) {
  return {
    descricao_solucao: conclusao?.descricao_solucao || "",
    observacoes: conclusao?.observacoes || "",
  };
}

function UltimaAtualizacao({ conclusao }) {
  if (!conclusao?.atualizado_em) {
    return null;
  }

  return (
    <p className="text-xs text-gray-500">
      Última atualização:{" "}
      {formatarDataHora(conclusao.atualizado_em)} ·{" "}
      {conclusao.atualizado_por_nome || "-"}
    </p>
  );
}

/*
 * A Conclusão é o relatório do serviço e tem rota própria na API, por
 * isso a seção faz a própria busca. O técnico responsável a edita como
 * rascunho em execução e na pausa; nos outros casos, ela é só leitura.
 * A página troca a chave da seção quando a edição começa ou termina, e o
 * texto digitado e não salvo sobrevive às outras recargas.
 */
export default function SecaoConclusaoOrdemServico({
  ordemServicoId,
  versao,
  podeEditar,
  podeConcluir,
  onConcluir,
}) {
  const [conclusao, setConclusao] = useState(null);
  const [erroCarregamento, setErroCarregamento] = useState(false);
  const [mensagem, setMensagem] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    control,
    getValues,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: valoresDoFormulario(null) });

  const descricaoSolucao = useWatch({ control, name: "descricao_solucao" });
  const observacoes = useWatch({ control, name: "observacoes" });

  /*
   * Busca de novo quando a versão muda, depois do salvamento feito pelo
   * concluir. O estado só muda quando a resposta chega.
   */
  useEffect(() => {
    let ativo = true;

    buscarConclusaoOrdemServico(ordemServicoId)
      .then((dados) => {
        if (ativo) {
          setConclusao(dados);
          reset(valoresDoFormulario(dados));
        }
      })
      .catch((error) => {
        console.error("Erro ao carregar a Conclusão:", error);

        if (ativo) {
          setErroCarregamento(true);
        }
      });

    return () => {
      ativo = false;
    };
  }, [ordemServicoId, versao, reset]);

  async function salvar(valores) {
    setMensagem(null);

    try {
      const resposta = await salvarConclusaoOrdemServico(
        ordemServicoId,
        valores,
      );

      setConclusao(resposta);
      reset(valoresDoFormulario(resposta));
      setMensagem({ tipo: "sucesso", texto: "Conclusão salva." });
    } catch (error) {
      console.error("Erro ao salvar a Conclusão:", error);

      setMensagem({
        tipo: "erro",
        texto: obterMensagemErroOrdemServico(
          error,
          "Não foi possível salvar a Conclusão.",
        ),
      });
    }
  }

  /*
   * O salvamento aceita a descrição vazia, como rascunho; o concluir,
   * não. A página abre a confirmação e salva o texto antes de concluir.
   */
  function pedirConclusao() {
    setMensagem(null);

    const valores = getValues();

    if (!valores.descricao_solucao.trim()) {
      setError("descricao_solucao", {
        type: "manual",
        message:
          "Preencha a descrição da solução antes de concluir a ordem de serviço.",
      });

      return;
    }

    onConcluir(valores);
  }

  let conteudo;

  if (erroCarregamento) {
    conteudo = (
      <CaixaMensagem titulo="Não foi possível carregar a Conclusão." />
    );
  } else if (conclusao === null) {
    conteudo = (
      <p className="text-gray-500 text-sm font-bold">Carregando Conclusão...</p>
    );
  } else if (!podeEditar) {
    conteudo = (
      <div className="space-y-5">
        <Campo rotulo="Descrição da solução" classeValor="whitespace-pre-wrap">
          {conclusao.descricao_solucao || "-"}
        </Campo>

        <Campo rotulo="Observações" classeValor="whitespace-pre-wrap">
          {conclusao.observacoes || "-"}
        </Campo>

        <UltimaAtualizacao conclusao={conclusao} />
      </div>
    );
  } else {
    conteudo = (
      <form onSubmit={handleSubmit(salvar)} noValidate className="space-y-5">
        <div>
          <label htmlFor="descricao-solucao" className={CLASSE_ROTULO}>
            Descrição da solução{" "}
            <span className="text-xs text-gray-500">
              (obrigatória para concluir)
            </span>
          </label>

          <textarea
            id="descricao-solucao"
            rows={6}
            maxLength={2000}
            disabled={isSubmitting}
            placeholder="Descreva o que foi feito no serviço."
            className={CLASSE_CAMPO}
            {...register("descricao_solucao", {
              onChange: () => clearErrors("descricao_solucao"),
            })}
          />

          {errors.descricao_solucao && (
            <p className="text-red-500 text-xs mt-1">
              {errors.descricao_solucao.message}
            </p>
          )}

          <div className="flex justify-end mt-1">
            <span className="text-xs text-gray-500">
              {(descricaoSolucao || "").length}/2000
            </span>
          </div>
        </div>

        <div>
          <label htmlFor="observacoes-conclusao" className={CLASSE_ROTULO}>
            Observações
          </label>

          <textarea
            id="observacoes-conclusao"
            rows={3}
            maxLength={1000}
            disabled={isSubmitting}
            className={CLASSE_CAMPO}
            {...register("observacoes")}
          />

          <div className="flex justify-end mt-1">
            <span className="text-xs text-gray-500">
              {(observacoes || "").length}/1000
            </span>
          </div>
        </div>

        <UltimaAtualizacao conclusao={conclusao} />

        {mensagem && (
          <CaixaMensagem
            tipo={mensagem.tipo}
            onFechar={() => setMensagem(null)}
          >
            {mensagem.texto}
          </CaixaMensagem>
        )}

        <div className="flex flex-col sm:flex-row sm:justify-end gap-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium outline-none focus:bg-blue-700 focus:ring-2 focus:ring-blue-500"
          >
            {isSubmitting ? "Salvando..." : "Salvar"}
          </button>

          {podeConcluir && (
            <button
              type="button"
              onClick={pedirConclusao}
              disabled={isSubmitting}
              className="w-full sm:w-auto px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium outline-none focus:bg-green-700 focus:ring-2 focus:ring-green-500"
            >
              Concluir
            </button>
          )}
        </div>

        {!podeConcluir && (
          <p className="text-xs text-gray-500 sm:text-right">
            Para concluir, continue a execução.
          </p>
        )}
      </form>
    );
  }

  return (
    <section>
      <h2 className="text-lg font-semibold border-b border-gray-400 pb-2 mb-4 text-gray-700">
        Conclusão
      </h2>

      {conteudo}
    </section>
  );
}
