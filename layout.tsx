import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Rachel: Memory Lab — Demo",
  description: "Text adventure with retro live-draw visuals."
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en"><body>{children}</body></html>
  );
}