import React from "react";
import ColaboradorForm from "../../components/ColaboradorForm";
import { criarColaborador } from "../../api/colaboradores";

export default function CriarColaborador() {
  const onSubmitCriar = (payload) => criarColaborador(payload);

  return (
    <div className="max-w-4xl mx-auto p-4 bg-white border border-gray-300 shadow-xl rounded-lg mt-6">
      <ColaboradorForm onSubmit={onSubmitCriar} />
    </div>
  );
}
