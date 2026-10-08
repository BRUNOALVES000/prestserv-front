import React from "react";
import { twMerge } from "tailwind-merge";

export function Checkbox({ rotulo, value, className="", ...props }) {
  return(
    <>
    <label className="flex items-center gap-2 cursor-pointer">
      <input
        type="checkbox"
        value={value}
        className={twMerge(
          "w-4 h-4 text-blue-600 focus:ring-blue-500 border border-gray-300 cursor-pointer",
          className
        )}
        {...props}
      />

      <span className="text-sm font-medium text-gray-700">
        {rotulo}
      </span>
    </label>
    </>
  );
}