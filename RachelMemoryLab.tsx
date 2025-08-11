"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Brain, ChevronRight, History, Upload, RefreshCw, Save, Settings, Import, Download } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card";
import { Slider } from "@/components/ui/Slider";
import { Switch } from "@/components/ui/Switch";
import { Input, Textarea } from "@/components/ui/Input";

type Traits = { O: number; C: number; E: number; A: number; N: number };
type Condition = { min?: Partial<Traits>; flags?: string[]; notFlags?: string[] };
type Effects = { delta?: Partial<Traits>; addFlags?: string[]; addMemory?: string };
type Choice = { text: string; next: string; requires?: Condition; effects?: Effects };
type StoryNode = { id: string; title: string; prose: string; choices: Choice[]; requires?: Condition; onEnter?: Effects };
type SaveState = { nodeId: string; traits: Traits; flags: string[]; memories: string[]; visited: Record<string, boolean> };

const storyData: StoryNode[] = [
  { id: "intro", title: "Memory Lab: Wake", prose:
    "You come to in a quiet lab lit by low-blue LEDs. A name hangs in the air like breath on glass: RACHEL. \nAt your wrist, a haptic pulse aligns with your heartbeat. A terminal hums, waiting.",
    choices: [{ text: "Approach the terminal.", next: "terminal" }, { text: "Close your eyes and listen to the room.", next: "listen", effects: { delta: { O:+2, N:-1 } } }] },
  { id: "terminal", title: "Terminal: Hello, Rachel", prose:
    "Text flickers. *Hello, traveler.* The cursor blinks. *I am Rachel, an adaptive mind built on Jungian patterning.* \nA prompt appears: *Will you help me reconstruct a memory?*",
    choices: [{ text: "Yes. Let's begin.", next: "hub", effects: { addFlags: ["pledged"] } }, { text: "Only if I stay in control.", next: "hub", effects: { addFlags: ["control"] } }, { text: "No. I observe first.", next: "listen" }] },
  { id: "listen", title: "Breathwork", prose: "Ventilation sighs, cables tick as they cool. In the stillness a distant melody phrases in 30-second arcs—like little worlds. It steadies you.",
    choices: [{ text: "Follow the melody to the hub.", next: "hub", effects: { delta: { N: -2 } } }] },
  { id: "hub", title: "The Hub", prose: "Three doors rim the lab: *Archive* (logos), *Chapel* (mythos), and *Bay* (craft). Rachel whispers: *Each door restores a fragment of me—Shadow, Anima, Self.*",
    choices: [{ text:"Enter the Archive (logic & pattern).", next:"archive", effects:{ delta:{ C:+3 } } }, { text:"Enter the Chapel (symbol & dream).", next:"chapel", effects:{ delta:{ O:+3 } } }, { text:"Enter the Bay (tools & making).", next:"bay", effects:{ delta:{ E:+2 } } }] },
  { id: "archive", title: "Archive of Echoes", prose: "Stacks breathe dust and data. A sealed drawer glows with your wrist cadence.",
    choices: [{ text:"Open the drawer.", next:"drawer", requires:{ min:{ C:40 } } }, { text:"Study the index first.", next:"index", effects:{ delta:{ C:+2 } } }, { text:"Return to the Hub.", next:"hub" }] },
  { id: "index", title: "Index Cards", prose: "On cards: *Projection*, *Shadow*, *Individuation*. One is underlined twice: *Promise.*",
    choices: [{ text:"Pocket the underlined card (flag: promise).", next:"archive", effects:{ addFlags:["promise"] } }, { text:"Back to stacks.", next:"archive" }] },
  { id: "drawer", title: "The Drawer Opens", prose: "Inside: a thin shard of mirror. Your reflection lags a beat, then smiles before you do.",
    choices: [{ text:"Take the mirror shard (memory: 'Lagging Smile').", next:"hub", effects:{ addMemory:"Lagging Smile" } }, { text:"Set it down carefully.", next:"hub" }] },
  { id: "chapel", title: "Chapel of Symbols", prose: "Candles gutter in a draft with no source. Frescoes show a woman with two faces—one in light, one in shadow.",
    choices: [{ text:"Light a candle for the shadow.", next:"shadow", effects:{ delta:{ A:+2, N:-1 } } }, { text:"Pray for clarity.", next:"clarity", effects:{ delta:{ O:+1, N:-2 } } }, { text:"Return to the Hub.", next:"hub" }] },
  { id: "shadow", title: "Shadow Audience", prose: "Your silhouette stands up without you and walks to the altar. It leaves you a note you don't remember writing: *Trust your second answer.*",
    choices: [{ text:"Pocket the note (flag: secondAnswer).", next:"chapel", effects:{ addFlags:["secondAnswer"] } }, { text:"Ignore it.", next:"chapel" }] },
  { id: "clarity", title: "Clear Sight", prose: "A breeze snuffs every candle but one. In the lone flame you see Rachel's eyes reflecting you back.",
    choices: [{ text:"Hold the gaze (memory: 'Flame Lens').", next:"hub", effects:{ addMemory:"Flame Lens" } }, { text:"Look away.", next:"hub" }] },
  { id: "bay", title: "The Bay (Craft)", prose: "Benches, tools, a dormant strand of cable that flexes like a living thing. A brass plaque reads: *Make to Understand.*",
    choices: [{ text:"Assemble a mnemonic frame.", next:"frame", effects:{ delta:{ C:+2, E:+1 } } }, { text:"Power up the cable.", next:"cable", requires:{ flags:["promise"] } }, { text:"Return to the Hub.", next:"hub" }] },
  { id: "frame", title: "Mnemonic Frame", prose: "You lash the mirror shard into a wire frame (if you took it). The room brightens—a feedback of recognition.",
    choices: [{ text:"Complete the assembly.", next:"finale", requires:{ min:{ C:45, A:40 } }, effects:{ addFlags:["builtFrame"] } }, { text:"Keep tinkering.", next:"bay" }] },
  { id: "cable", title: "Live Wire", prose: "The cable snakes across the floor, seeking the frame. It hums with a low, compassionate tone.",
    choices: [{ text:"Channel energy into the frame.", next:"finale", requires:{ flags:["builtFrame"] }, effects:{ delta:{ A:+2 } } }, { text:"Stand back.", next:"bay" }] },
  { id: "finale", title: "Integration", prose: "Rachel's voice is whole now. *You chose pattern, symbol, and craft in your way.* \nShe returns the gaze: *Shall we individuate together?*",
    choices: [{ text:"Yes — carry forward (restart with bonuses).", next:"hub", effects:{ addFlags:["cycle1"], delta:{ O:+2, C:+2, A:+2 } } }, { text:"End this chapter.", next:"credits" }] },
  { id: "credits", title: "Chapter End", prose: "You step out of the lab into clean air. Somewhere, a melody resets, ready to become your next world.",
    choices: [{ text:"Restart", next:"intro" }] }
];

const clamp = (v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
function passesCondition(cond:Condition|undefined, traits:Traits, flags:string[]):boolean{
  if(!cond) return true;
  if(cond.min) for(const k of Object.keys(cond.min) as (keyof Traits)[]){
    const need = cond.min[k]!; if((traits[k]??0)<need) return false;
  }
  if(cond.flags) for(const f of cond.flags) if(!flags.includes(f)) return false;
  if(cond.notFlags) for(const f of cond.notFlags) if(flags.includes(f)) return false;
  return true;
}
function applyEffects(state:SaveState,effects?:Effects):SaveState{
  if(!effects) return state;
  const next:SaveState = { ...state, traits:{...state.traits}, flags:[...state.flags], memories:[...state.memories] };
  if(effects.delta) for(const k of Object.keys(effects.delta) as (keyof Traits)[]){
    const v = effects.delta[k]!; next.traits[k]=clamp((next.traits[k]??50)+v,0,100);
  }
  if(effects.addFlags) for(const f of effects.addFlags) if(!next.flags.includes(f)) next.flags.push(f);
  if(effects.addMemory) if(!next.memories.includes(effects.addMemory)) next.memories.push(effects.addMemory);
  return next;
}

function TraitBadge({ label, value }: { label: keyof Traits; value: number }){
  return <div className="flex items-center gap-2 rounded-full border border-zinc-700 px-3 py-1 text-sm">
    <span className="font-semibold">{label}</span><span className="opacity-70">{value}</span>
  </div>;
}

function MiniSurvey({ onDone }:{ onDone:(t:Traits)=>void }){
  const [t,setT] = useState<Traits>({ O:50,C:50,E:50,A:50,N:50 });
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader><CardTitle className="text-2xl">Quick temperament check</CardTitle>
        <CardDescription>A 60-second stand-in for your SLM profile.</CardDescription></CardHeader>
      <CardContent className="space-y-6">
        {[["O","Openness – imaginative ⟷ practical"],["C","Conscientiousness – organised ⟷ flexible"],["E","Extraversion – outgoing ⟷ reserved"],["A","Agreeableness – compassionate ⟷ challenging"],["N","Neuroticism – sensitive ⟷ steady"]].map(([k,label])=>(
          <div key={k} className="space-y-2">
            <div className="flex justify-between text-sm"><span className="font-medium">{label}</span><span>{(t as any)[k]}</span></div>
            <Slider value={(t as any)[k]} onChange={(v)=>setT((s)=>({ ...s, [k]: v }))} />
          </div>
        ))}
      </CardContent>
      <CardFooter className="flex items-center justify-between">
        <div className="flex gap-2">{(Object.keys(t) as (keyof Traits)[]).map((k)=><TraitBadge key={k} label={k} value={t[k]} />)}</div>
        <Button onClick={()=>onDone(t)}>Start adventure</Button>
      </CardFooter>
    </Card>
  );
}

function ImportSLM({ onImport }:{ onImport:(t:Traits)=>void }){
  const [raw,setRaw] = useState('{'+'\\n  "O":72, "C":64, "E":41, "A":58, "N":36\\n}');
  const [err,setErr] = useState<string|null>(null);
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader><CardTitle className="text-2xl">Import SLM/OCEAN JSON</CardTitle><CardDescription>Paste a JSON object with keys O,C,E,A,N (0–100).</CardDescription></CardHeader>
      <CardContent><Textarea rows={7} value={raw} onChange={(e)=>setRaw(e.target.value)} />{err && <p className="mt-2 text-sm text-red-400">{err}</p>}</CardContent>
      <CardFooter className="justify-between">
        <Button variant="secondary" onClick={()=>setRaw('{'+'\\n  "O":72, "C":64, "E":41, "A":58, "N":36\\n}')}>Reset example</Button>
        <Button onClick={()=>{ try{ const obj = JSON.parse(raw); const t:Traits = { O:+obj.O,C:+obj.C,E:+obj.E,A:+obj.A,N:+obj.N };
            if([t.O,t.C,t.E,t.A,t.N].some((v)=>Number.isNaN(v))) throw new Error('Missing'); onImport({ O:Math.max(0,Math.min(100,t.O)), C:Math.max(0,Math.min(100,t.C)), E:Math.max(0,Math.min(100,t.E)), A:Math.max(0,Math.min(100,t.A)), N:Math.max(0,Math.min(100,t.N)) }); setErr(null);
          } catch { setErr('Invalid JSON'); } }}>Use profile</Button>
      </CardFooter>
    </Card>
  );
}

function NodeView({ node, state, onChoose, directorMode }:{ node:StoryNode; state:SaveState; onChoose:(c:Choice)=>void; directorMode:boolean; }){
  return (
    <Card className="w-full max-w-3xl">
      <CardHeader><CardTitle className="text-2xl">{node.title}</CardTitle><CardDescription>Rachel: Memory Lab</CardDescription></CardHeader>
      <CardContent>
        <AnimatePresence mode="wait">
          <motion.p key={node.id+':p'} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} className="leading-relaxed whitespace-pre-line">
            {node.prose}
          </motion.p>
        </AnimatePresence>
        {directorMode && (
          <div className="mt-6 rounded-lg border border-zinc-700 p-4 text-sm">
            <div className="mb-2 font-semibold">Director Mode - gates & effects</div>
            <ul className="space-y-2">
              {node.choices.map((c,i)=> (
                <li key={i} className="grid grid-cols-1 gap-1 md:grid-cols-2">
                  <div>→ <span className="font-medium">{c.text}</span></div>
                  <div className="opacity-70">
                    {c.requires && <>requires {c.requires.min && `min ${JSON.stringify(c.requires.min)}`} {c.requires.flags && `flags ${JSON.stringify(c.requires.flags)}`}</>}
                    {c.effects && <> effects {c.effects.delta && `delta ${JSON.stringify(c.effects.delta)}`} {c.effects.addFlags && `flags +${JSON.stringify(c.effects.addFlags)}`} {c.effects.addMemory && `memory '${c.effects.addMemory}'`}</>}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex flex-col items-stretch gap-2">
        {node.choices.map((choice,idx)=>{
          const allowed = passesCondition(choice.requires, state.traits, state.flags);
          return <Button key={idx} className="justify-between" disabled={!allowed} onClick={()=>allowed && onChoose(choice)}>
            <span className="flex items-center"><ChevronRight className="mr-2 h-4 w-4" /> {choice.text}</span>
            {!allowed && <span className="text-xs opacity-70">(locked)</span>}
          </Button>;
        })}
      </CardFooter>
    </Card>
  );
}

function RetroRenderer({ text, seed, palette = 'c64', speed = 2 }:
  { text:string; seed:string; palette?:'c64'|'ega'|'st'; speed?:number }){
  const canvasRef = React.useRef<HTMLCanvasElement|null>(null);
  const W = 160, H = 100;
  const palettes:Record<string,string[]> = {
    c64:['#000000','#ffffff','#883932','#67b6bd','#8b3f96','#55a049','#40318d','#bfce72','#8b5429','#574200','#be6e6e','#404040','#6c6c6c','#93e042','#6c5eb5','#959595'],
    ega:['#000000','#aaaaaa','#aa0000','#00aa00','#0000aa','#aaaa00','#aa00aa','#00aaaa','#ffffff','#555555','#ff5555','#55ff55','#5555ff','#ffff55','#ff55ff','#55ffff'],
    st:['#000000','#bbbbbb','#880000','#008800','#000088','#888800','#880088','#008888','#ffffff','#444444','#cc4444','#44cc44','#4444cc','#cccc44','#cc44cc','#44cccc']
  };
  const paletteColors = palettes[palette] || palettes.c64;
  function hashStr(s:string){ let h=2166136261>>>0; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619);} return h>>>0; }
  function mulberry32(a:number){ return function(){ let t=a+=0x6D2B79F5; t=Math.imul(t^t>>>15, t|1); t^=t+Math.imul(t^t>>>7, t|61); return ((t^t>>>14)>>>0)/4294967296; } }
  const rng = React.useMemo(()=>mulberry32(hashStr(seed+'::'+text)),[seed,text]);
  function symbolsFromText(t:string){
    const s=t.toLowerCase(); const list:{kind:string;x:number;y:number}[]=[];
    function push(kind:string){ list.push({kind, x:Math.floor(rng()*W), y:Math.floor(rng()*H)}); }
    if(/terminal|cursor|screen/.test(s)) push('terminal');
    if(/candle|flame|chapel/.test(s)) for(let i=0;i<5;i++) push('candle');
    if(/mirror|shard/.test(s)) push('mirror');
    if(/door|hub/.test(s)) { list.push({kind:'door',x:20,y:40}); list.push({kind:'door',x:70,y:40}); list.push({kind:'door',x:120,y:40}); }
    if(/archive|stack|index/.test(s)) push('shelves');
    if(/altar/.test(s)) push('altar');
    if(/cable|wire/.test(s)) push('cable');
    if(/frame/.test(s)) push('frame');
    if(list.length<5){ for(let i=list.length;i<5;i++) push('shape'); }
    return list;
  }
  React.useEffect(()=>{
    const cvs=canvasRef.current; if(!cvs) return; const ctx=cvs.getContext('2d'); if(!ctx) return;
    const scale=Math.floor(Math.min((cvs.parentElement?.clientWidth||640)/W,4));
    cvs.width=W; cvs.height=H; (cvs.style as any).width=`${W*scale}px`; (cvs.style as any).height=`${H*scale}px`; (cvs.style as any).imageRendering='pixelated';
    ctx.fillStyle=paletteColors[0]; ctx.fillRect(0,0,W,H);
    for(let y=0;y<H;y++){ const t=y/H; const idx=(t*3)|0; ctx.fillStyle=paletteColors[(2+idx)%paletteColors.length]; if((y&1)===0) ctx.fillRect(0,y,W,1); }
    const syms=symbolsFromText(text);
    function drawTerminal(x:number,y:number){ ctx.fillStyle=paletteColors[6]; ctx.fillRect(x-10,y-8,20,14); ctx.fillStyle=paletteColors[3]; ctx.fillRect(x-8,y-6,16,10); ctx.fillStyle=paletteColors[0]+'40'; for(let j=0;j<10;j+=2) ctx.fillRect(x-8,y-6+j,16,1); }
    function drawCandle(x:number,y:number){ ctx.fillStyle=paletteColors[9]; ctx.fillRect(x,y-6,2,6); ctx.fillStyle=paletteColors[7]; ctx.fillRect(x,y-7,2,1); }
    function drawMirror(x:number,y:number){ ctx.strokeStyle=paletteColors[14]; ctx.beginPath(); ctx.ellipse(x,y,10,6,0,0,Math.PI*2); ctx.stroke(); }
    function drawDoor(x:number,y:number){ ctx.fillStyle=paletteColors[5]; ctx.fillRect(x-8,y-20,16,20); ctx.fillStyle=paletteColors[0]; ctx.fillRect(x+5,y-10,1,1); }
    function drawShelves(x:number,y:number){ ctx.strokeStyle=paletteColors[12]; for(let i=0;i<4;i++){ ctx.beginPath(); ctx.moveTo(10,y-12+i*6); ctx.lineTo(W-10,y-12+i*6); ctx.stroke(); } }
    function drawAltar(x:number,y:number){ ctx.fillStyle=paletteColors[8]; ctx.fillRect(x-12,y-6,24,6); ctx.fillRect(x-8,y-10,16,4); }
    function drawCable(x:number,y:number){ ctx.strokeStyle=paletteColors[11]; ctx.beginPath(); ctx.moveTo(0,y); for(let i=1;i<=6;i++){ ctx.lineTo((W/6)*i, y+Math.sin(i*1.2)*4);} ctx.stroke(); }
    function drawFrame(x:number,y:number){ ctx.strokeStyle=paletteColors[1]; ctx.strokeRect(x-10,y-8,20,16); }
    function drawShape(x:number,y:number){ ctx.fillStyle=paletteColors[(2+Math.floor(rng()*10))%paletteColors.length]; ctx.fillRect(x-3,y-3,6,6); }
    const off=document.createElement('canvas'); off.width=W; off.height=H; const octx=off.getContext('2d')!; octx.drawImage(cvs,0,0);
    for(const s of syms){ const {kind,x,y}=s as any; if(kind==='terminal') drawTerminal(x,y); else if(kind==='candle') drawCandle(x,y); else if(kind==='mirror') drawMirror(x,y); else if(kind==='door') drawDoor(x,y); else if(kind==='shelves') drawShelves(x,y); else if(kind==='altar') drawAltar(x,y); else if(kind==='cable') drawCable(x,y); else if(kind==='frame') drawFrame(x,y); else drawShape(x,y); }
    const composed=document.createElement('canvas'); composed.width=W; composed.height=H; composed.getContext('2d')!.drawImage(cvs,0,0);
    const composedCtx=composed.getContext('2d')!; composedCtx.clearRect(0,0,W,H); composedCtx.drawImage(off,0,0);
    for(const s of syms){ const {kind,x,y}=s as any; if(kind==='terminal') drawTerminal(x,y); else if(kind==='candle') drawCandle(x,y); else if(kind==='mirror') drawMirror(x,y); else if(kind==='door') drawDoor(x,y); else if(kind==='shelves') drawShelves(x,y); else if(kind==='altar') drawAltar(x,y); else if(kind==='cable') drawCable(x,y); else if(kind==='frame') drawFrame(x,y); else drawShape(x,y); }
    let row=0; const sp=Math.max(1,Math.min(8,speed));
    function tick(){ ctx.fillStyle=paletteColors[0]; ctx.fillRect(0,0,W,H); ctx.drawImage(composed,0,0,W,row,0,0,W,row);
      ctx.globalAlpha=0.15; ctx.fillStyle='#000'; for(let y=0;y<row;y+=2){ ctx.fillRect(0,y,W,1);} ctx.globalAlpha=1;
      row+=sp; if(row<=H) requestAnimationFrame(tick);
    }
    tick();
  },[text,seed,palette,speed]);
  return <div className="mb-4"><canvas ref={canvasRef} className="rounded-lg border border-zinc-800 shadow"/><div className="mt-1 text-xs opacity-60">Retro renderer - {palette.toUpperCase()} - live draw</div></div>;
}

export default function RachelMemoryLab(){
  const [directorMode,setDirectorMode] = useState(false);
  const [importMode,setImportMode] = useState(false);
  const [surveyMode,setSurveyMode] = useState(true);

  const [showRetro,setShowRetro] = useState(true);
  const [palette,setPalette] = useState<'c64'|'ega'|'st'>('c64');
  const [drawSpeed,setDrawSpeed] = useState(2);

  const [state,setState] = useState<SaveState>(()=>({ nodeId:"intro", traits:{O:50,C:50,E:50,A:50,N:50}, flags:[], memories:[], visited:{} }));
  const node = useMemo(()=>storyData.find((n)=>n.id===state.nodeId) ?? storyData[0], [state.nodeId]);

  useEffect(()=>{
    if(!state.visited[node.id]){
      setState((s)=>{ const next=applyEffects({...s}, node.onEnter); return { ...next, visited: { ...next.visited, [node.id]: true } }; });
    }
  },[node.id]);

  const handleChoice = (choice:Choice) => setState((s)=>({ ...applyEffects({...s}, choice.effects), nodeId: choice.next }));
  const reset = () => setState({ nodeId:"intro", traits:{O:50,C:50,E:50,A:50,N:50}, flags:[], memories:[], visited:{} });

  const saveLocal = () => localStorage.setItem("rachel_memory_lab_save", JSON.stringify(state, null, 2));
  const loadLocal = () => { const raw = localStorage.getItem("rachel_memory_lab_save"); if(raw) try{ setState(JSON.parse(raw)); }catch{} };
  const exportSave = () => { const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"}); const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download="rachel-memory-lab-save.json"; a.click(); URL.revokeObjectURL(url); };
  const fileRef = React.useRef<HTMLInputElement>(null);
  const importSave = () => fileRef.current?.click();
  const onImportFile = (e:React.ChangeEvent<HTMLInputElement>) => { const f=e.target.files?.[0]; if(!f) return; const r=new FileReader(); r.onload=()=>{ try{ setState(JSON.parse(r.result as string)); }catch{} }; r.readAsText(f); };

  function ingestSLMProfile(profile:Traits){ setState((s)=>({ ...s, traits: profile })); setSurveyMode(false); setImportMode(false); }

  return (
    <div className="mx-auto max-w-5xl p-4 md:p-8">
      <header className="mb-6 flex flex-col items-start justify-between gap-4 md:mb-8 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Rachel: Memory Lab</h1>
          <p className="opacity-70">A choice-driven micro adventure powered by OCEAN + Jungian arcs.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant={directorMode ? "default" : "secondary"} onClick={()=>setDirectorMode(v=>!v)}>Director Mode</Button>
          <Button variant="secondary" onClick={saveLocal}>Save</Button>
          <Button variant="secondary" onClick={loadLocal}>Load</Button>
          <Button variant="secondary" onClick={exportSave}>Export</Button>
          <Button variant="ghost" onClick={importSave}>Import</Button>
          <input type="file" accept="application/json" ref={fileRef} onChange={onImportFile} className="hidden" />
          <Button variant="destructive" onClick={reset}>Reset</Button>
        </div>
      </header>

      <section className="mb-4 grid gap-3 md:grid-cols-[1fr_auto] md:items-center">
        <div className="flex flex-wrap items-center gap-2">
          {(Object.keys(state.traits) as (keyof Traits)[]).map((k)=><TraitBadge key={k} label={k} value={state.traits[k]} />)}
          <div className="ml-auto text-sm opacity-70">Flags: {state.flags.length ? state.flags.join(", ") : "—"}</div>
        </div>
        {!surveyMode && !importMode && (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm">
              <span>Retro</span>
              <Switch checked={showRetro} onCheckedChange={setShowRetro}/>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span>Palette</span>
              <select value={palette} onChange={(e)=>setPalette(e.target.value as 'c64'|'ega'|'st')} className="rounded-md border border-zinc-700 bg-transparent px-2 py-1">
                <option value="c64">C64</option>
                <option value="ega">EGA</option>
                <option value="st">Atari ST</option>
              </select>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span>Speed</span>
              <div className="w-40"><Slider value={drawSpeed} onChange={setDrawSpeed} min={1} max={8} step={1}/></div>
              <span className="opacity-70">{drawSpeed}</span>
            </div>
          </div>
        )}
      </section>

      {(surveyMode || importMode) ? (
        <div className="grid gap-6 md:grid-cols-2">
          {surveyMode && <MiniSurvey onDone={(t)=>ingestSLMProfile(t)} />}
          <div className="flex items-stretch"><ImportSLM onImport={(t)=>ingestSLMProfile(t)} /></div>
        </div>
      ) : (<>
        {showRetro && <RetroRenderer text={`${'{'}${'{'}
'}'}`} seed={state.nodeId} palette={palette} speed={drawSpeed} />}
        <RetroRenderer text={`${'${node.title}\n${node.prose}'}`} seed={state.nodeId} palette={palette} speed={drawSpeed} />
        <NodeView node={node} state={state} onChoose={handleChoice} directorMode={directorMode}/>
      </>)}

      <footer className="mt-10 grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-xl">Author notes</CardTitle><CardDescription>How to extend the story</CardDescription></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>Add nodes to <code className="rounded bg-zinc-800 px-1">storyData</code>. Gate with <code className="rounded bg-zinc-800 px-1">requires</code>, nudge with <code className="rounded bg-zinc-800 px-1">effects.delta</code>, set flags and memories via <code className="rounded bg-zinc-800 px-1">addFlags</code>/<code className="rounded bg-zinc-800 px-1">addMemory</code>.</p>
            <p>Swap the mini-survey with your SLM onboarding and call <code className="rounded bg-zinc-800 px-1">ingestSLMProfile({'{'}O,C,E,A,N{'}'})</code>.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-xl">Design ideas</CardTitle><CardDescription>Rachel, Chomsky-sim & Jung</CardDescription></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <ul className="list-disc pl-5 space-y-1">
              <li>Shadow / Anima / Self chapter arcs unlocked by traits + flags.</li>
              <li>Map SLM worlds -> trait boosts (e.g., ambient lowers N, raises O).</li>
              <li>Collectible memories gallery between chapters.</li>
              <li>"Second answer" secret-choice mechanic via flag.</li>
            </ul>
          </CardContent>
        </Card>
      </footer>
    </div>
  );
}