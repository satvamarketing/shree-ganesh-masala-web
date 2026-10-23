"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="min-h-11 cursor-pointer rounded-full bg-red px-5 text-[15px] font-bold text-white hover:bg-red-dark print:hidden"
    >
      Print
    </button>
  );
}
