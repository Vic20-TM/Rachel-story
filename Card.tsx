import * as React from "react";
export function Card({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>){ return <div className={`card ${className}`} {...props} />; }
export function CardHeader({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>){ return <div className={`border-b border-zinc-800 p-4 ${className}`} {...props} />; }
export function CardTitle({ className = "", ...props }: React.HTMLAttributes<HTMLHeadingElement>){ return <h2 className={`text-xl font-semibold ${className}`} {...props} />; }
export function CardDescription({ className = "", ...props }: React.HTMLAttributes<HTMLParagraphElement>){ return <p className={`text-sm opacity-70 ${className}`} {...props} />; }
export function CardContent({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>){ return <div className={`p-4 ${className}`} {...props} />; }
export function CardFooter({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>){ return <div className={`border-t border-zinc-800 p-4 ${className}`} {...props} />; }