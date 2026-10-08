import React from "react";
import ClienteForm from "../../components/ClienteForm";
import { criarCliente } from "../../api/clientes";

export default function CriarCliente() {
  const onSubmitCriar = (payload) => criarCliente(payload);

  return (
    <div className="max-w-4xl mx-auto p-4 bg-white border border-gray-300 shadow-xl rounded-lg mt-6">
      <ClienteForm onSubmit={onSubmitCriar} />
    </div>
  );
}
