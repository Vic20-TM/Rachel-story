# Rachel: Memory Lab — Demo (Lovable-ready)

Paste this prompt into Lovable first to scaffold:

```
Build a Next.js 14 app (App Router, TypeScript) called **“Rachel: Memory Lab — Demo.”**
Use Tailwind CSS and Framer Motion. Dark, minimal UI.

Create simple UI primitives (Button, Card, Input, Textarea, Slider, Switch) as lightweight components under `components/ui/` (no shadcn setup).

Make the home page at `/` render a component `RachelMemoryLab` (I will paste the file) that shows:
- A mini OCEAN slider survey or JSON import (SLM placeholder),
- An interactive text adventure with nodes/choices,
- A **RetroRenderer** that live-draws each scene on a low-res canvas (C64/EGA/ST palettes), with a toggle, palette dropdown, and speed slider,
- Local save/load/export/import only (no auth, no backend).

Scaffold Tailwind, create `app/layout.tsx`, `app/page.tsx`, and a global dark style. Stop and wait for me to paste files.
```

Then add these files to match the folder structure and Run/Deploy.
