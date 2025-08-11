import * as React from "react";
export function Slider({ value, onChange, min=0, max=100, step=1 }:
  { value: number; onChange: (v:number)=>void; min?:number; max?:number; step?:number }){
  return (
    <input type="range" min={min} max={max} step={step} value={value}
      onChange={(e)=>onChange(Number(e.target.value))}
      className="h-2 w-full cursor-pointer appearance-none rounded bg-zinc-800 accent-zinc-100" />
  );
}