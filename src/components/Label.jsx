import React from "react";
import { twMerge } from "tailwind-merge";

export function Label({ className="", obrigatorio=false, titulo }) {
  return(
    <label
      className={twMerge(
        "block text-sm font-medium mb-1",
        className
      )}
    >
      {obrigatorio && <span className="text-red-500">* </span>}
      {titulo}
    </label>
  );
}