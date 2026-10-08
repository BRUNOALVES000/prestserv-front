import React from 'react'
import { twMerge } from 'tailwind-merge'

export function TextArea({ name="", rows="5", maxLength="500", className, ...props }) {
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