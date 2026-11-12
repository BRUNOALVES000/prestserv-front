import React from 'react'
import ReactSelect from "react-select"

export function SelectPesquisa({ options, placeholder="Selecione...", ...props}) {
  return (
    <ReactSelect
      options={options}
      placeholder={placeholder}
      isClearable
      noOptionsMessage={() =>"Nenhum resultado encontrado"}
      classNames={{
        control: (state) =>
          `w-full bg-white border shadow-sm rounded text-sm min-h-[38px] cursor-pointer transition-colors ${
            state.isFocused
              ? "border-gray-300 ring-1 ring-gray-400 outline-none"
              : "border-gray-300 hover:border-gray-300"
          }`,
        valueContainer: () => "px-3 py-1.5",
        input: () => "m-0 p-0 text-sm",
        placeholder: () => "text-gray-500",
        singleValue: () => "text-gray-900",
        menu: (state) =>
          `${state.placement === "top" ? "mb-1" : "mt-1"} bg-white border border-gray-300 rounded shadow-lg text-sm z-50`,
        option: (state) =>
          `px-3 py-2 cursor-pointer ${
            state.isFocused ? "bg-gray-100 text-gray-900" : "bg-white text-gray-700"
          }`,
      }}
      unstyled
      {...props}
    />
  );
}