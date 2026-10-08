import React from 'react'
import { twMerge } from 'tailwind-merge'

export function Select({ className="", children, ...props }) {
  return (
    <>
      <select
        className={twMerge(
          "w-full border border-gray-300 bg-white shadow-sm rounded px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-400",
          className
        )}
        {...props}
      >
        {children}
      </select>
    </>
  );
}