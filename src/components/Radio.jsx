import React from 'react'
import { twMerge } from 'tailwind-merge';

export function Radio({name, value, rotulo, className="", ...props}) {
  return (
    <label className="flex items-center gap-2 cursor-pointer mb-2">
      <input 
        type="radio"
        name={name}
        value={value}
        className={twMerge(
          "w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300 cursor-pointer",
          className
        )}
        {...props}
      />

      <span className="text-sm font-medium text-gray-700">
        {rotulo}
      </span>
    </label>
  );
}
