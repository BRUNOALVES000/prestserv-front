import React from "react";
import ServicoForm from "../../components/ServicoForm";
import { criarServico } from "../../api/servicos";

export default function CriarServico() {
  const onSubmitCriar = (payload) => criarServico(payload);

  return (
    <div className="max-w-4xl mx-auto p-4 bg-white border border-gray-300 shadow-xl rounded-lg mt-6">
      <ServicoForm onSubmit={onSubmitCriar} />
    </div>
  );
}