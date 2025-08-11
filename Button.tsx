import * as React from "react";
type Variant = "default" | "secondary" | "destructive" | "ghost";
export function Button({ className = "", variant = "default", disabled, ...props }:
  React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }){
  const base = "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition active:scale-[0.99]";
  const variants: Record<Variant,string> = {
    default:"bg-zinc-100 text-zinc-900 hover:bg-zinc-200 disabled:opacity-50",
    secondary:"bg-zinc-800 text-zinc-100 hover:bg-zinc-700 disabled:opacity-50",
    destructive:"bg-red-600 text-white hover:bg-red-700 disabled:opacity-50",
    ghost:"bg-transparent hover:bg-zinc-800/50 disabled:opacity-50"
  };
  return <button className={`${base} ${variants[variant]} ${className}`} disabled={disabled} {...props}/>;
}