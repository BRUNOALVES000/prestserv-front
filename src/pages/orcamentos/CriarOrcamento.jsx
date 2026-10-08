import React from "react";

import OrcamentoForm from "../../components/orcamentos/OrcamentoForm";

import {
  criarOrcamento,
} from "../../api/orcamentos";


export default function CriarOrcamento() {
  const onSubmitCriar = (
    payload
  ) =>
    criarOrcamento(
      payload
    );


  return (
    <div className="max-w-4xl mx-auto p-4 bg-white border border-gray-300 shadow-xl rounded-lg mt-6">
      <OrcamentoForm
        onSubmit={
          onSubmitCriar
        }
      />
    </div>
  );
}