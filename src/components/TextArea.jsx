import React from 'react'
import { twMerge } from 'tailwind-merge'

export function TextArea({ rows="5", maxLength="500", className, ...propsRecebidas }) {
  // O name fica fora das props repassadas ao textarea.
  const { name: _name, ...props } = propsRecebidas;

  return (
    <>
      <textarea
        rows={rows}
        maxLength={maxLength}
        className={twMerge(
          "w-full border border-gray-300 bg-white shadow-sm rounded px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-400",
          className
        )}
        {...props}
      />
    </>
  );
}