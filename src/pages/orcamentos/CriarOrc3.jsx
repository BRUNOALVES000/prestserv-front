import React from "react";
import { OrcForm3 } from "../../components/OrcForm3";

export default function () {
  const onSubmitCriar = async (payload) => {
    console.log("Payload recebido no formulário:", payload);

    await new Promise((resolve) => setTimeout(resolve, 500));
    
    return { id:999, ...payload };
  }

  return (

    <div className="max-w-4xl mx-auto p-4 bg-white border border-gray-300 shadow-xl rounded-lg mt-6">
      <OrcForm3 onSubmit={onSubmitCriar}/>
    </div>
  );
}