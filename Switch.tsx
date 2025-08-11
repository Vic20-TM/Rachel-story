import * as React from "react";
export function Switch({ checked, onCheckedChange }: { checked: boolean; onCheckedChange: (v: boolean)=>void }){
  return (
    <button type="button" onClick={() => onCheckedChange(!checked)}
      className={`h-6 w-11 rounded-full border border-zinc-600 px-0.5 transition ${checked ? "bg-zinc-100" : "bg-zinc-800"}`} aria-pressed={checked}>
      <span className={`block h-5 w-5 rounded-full bg-black transition ${checked ? "translate-x-5" : "translate-x-0"}`} />
    </button>
  );
}