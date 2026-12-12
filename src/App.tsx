import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, Battery, Bell, Calculator, CalendarDays, FileText, Folder, Grid2X2, HardDrive, Moon, Power, Search, Settings, ShieldCheck, Sparkles, Terminal, Wifi, X, Minus, Maximize2, StickyNote } from "lucide-react";

type AppId = "files" | "notes" | "terminal" | "calculator" | "calendar" | "settings" | "about";
const apps: { id: AppId; title: string; icon: typeof Folder }[] = [
  { id: "files", title: "File Explorer", icon: Folder },
  { id: "notes", title: "Nexus Notes", icon: StickyNote },
  { id: "terminal", title: "Terminal", icon: Terminal },
  { id: "calculator", title: "Calculator", icon: Calculator },
  { id: "calendar", title: "Calendar", icon: CalendarDays },
  { id: "settings", title: "Settings", icon: Settings },
  { id: "about", title: "About NEXUS", icon: Sparkles }
];

export default function App() {
  const [boot, setBoot] = useState(true);
  const [opened, setOpened] = useState<AppId[]>([]);
  const [active, setActive] = useState<AppId>("about");
  const [start, setStart] = useState(false);
  const [query, setQuery] = useState("");
  const [note, setNote] = useState(() => localStorage.getItem("nexus-note") ?? "Welcome to NEXUS OS.\n\nYour ideas live here. Start building something brilliant.");
  const [dark, setDark] = useState(true);
  const [wall, setWall] = useState("aurora");
  const [wifi, setWifi] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [batterySaver, setBatterySaver] = useState(false);
  const [terminal, setTerminal] = useState("NEXUS Terminal [Version 1.0.0]\nType help to see available commands.");
  const [command, setCommand] = useState("");
  const [calc, setCalc] = useState("0");
  const [clock, setClock] = useState(new Date());

  useEffect(() => {
    const timer = setTimeout(() => setBoot(false), 1200);
    const tick = setInterval(() => setClock(new Date()), 1000);
    return () => { clearTimeout(timer); clearInterval(tick); };
  }, []);
  useEffect(() => { localStorage.setItem("nexus-note", note); }, [note]);

  const open = (id: AppId) => {
    setOpened(old => old.includes(id) ? old : [...old, id]);
    setActive(id);
    setStart(false);
  };
  const close = (id: AppId) => setOpened(old => old.filter(item => item !== id));
  const runCommand = () => {
    const c = command.trim();
    if (!c) return;
    const responses: Record<string, string> = {
      help: "Available commands: help, about, date, whoami, ls, clear, neofetch",
      about: "NEXUS OS 1.0 — a browser-based desktop simulation.",
      whoami: "guest@nexus",
      ls: "Desktop  Documents  Downloads  Pictures  Projects",
      neofetch: "✦ NEXUS OS 1.0 | Web Runtime | React + TypeScript"
    };
    setTerminal(old => c === "clear" ? "" : old + "\n\nguest@nexus:~$ " + c + "\n" + (c === "date" ? new Date().toString() : responses[c] ?? "Command not found: " + c));
    setCommand("");
  };
  const runCalc = (key: string) => {
    if (key === "AC") return setCalc("0");
    if (key === "=") {
      try {
        if (!/^[0-9+*/().% -]+$/.test(calc)) throw new Error("Invalid");
        const result = Function('"use strict"; return (' + calc + ')')();
        setCalc(String(Number.isFinite(result) ? Number(result.toFixed(8)) : "Error"));
      } catch { setCalc("Error"); }
      return;
    }
    setCalc(old => old === "0" || old === "Error" ? key : old + key);
  };

  if (boot) return <div className="boot"><div className="logo">N<span>✦</span></div><h2>NEXUS OS</h2><div className="loader" /><small>INITIALIZING YOUR SPACE</small></div>;

  const current = apps.find(a => a.id === active)!;
  const Icon = current.icon;
  return <main className={`os ${dark ? "dark" : "light"} wall-${wall}`}>
    <header className="topbar">
      <button className="brand" onClick={() => setStart(v => !v)}><span className="brand-mark">N</span> NEXUS <small>OS</small></button>
      <div className="online"><i /> SYSTEM ONLINE / WORKSPACE 01</div>
      <div className="top-right"><span>{clock.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}</span><button onClick={() => open("settings")}>H</button></div>
    </header>
    <section className="desktop-icons">
      {apps.slice(0,5).map(({id,title,icon:AppIcon}) => <button key={id} onClick={() => open(id)}><AppIcon/><span>{title}</span></button>)}
    </section>
    <section className="welcome">
      <div className="eyebrow"><Sparkles size={14}/> YOUR DIGITAL SPACE</div>
      <h1>Make room<br/>for <em>possibility.</em></h1>
      <p>A calmer workspace for ambitious ideas.</p>
      <button className="text-button" onClick={() => open("about")}>Explore NEXUS ↗</button>
      <div className="status"><div><Activity/> Runtime <b>Stable</b></div><div><HardDrive/> Local storage <b>Ready</b></div><div><ShieldCheck/> Security <b>Protected</b></div></div>
    </section>
    <AnimatePresence>
      {start && <motion.div className="start-menu" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:12}}>
        <div className="menu-head"><b>Welcome back, HMA</b><button onClick={() => setStart(false)}><X/></button></div>
        <label className="search"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search apps..."/></label>
        <div className="app-grid">{apps.filter(a=>a.title.toLowerCase().includes(query.toLowerCase())).map(({id,title,icon:AppIcon})=><button key={id} onClick={()=>open(id)}><AppIcon/><span>{title}</span></button>)}</div>
        <small>NEXUS secure session</small>
      </motion.div>}
    </AnimatePresence>
    {opened.includes(active) && <motion.section className="window" drag dragMomentum={false} initial={{opacity:0,scale:.96}} animate={{opacity:1,scale:1}}>
      <div className="window-head"><span><Icon size={16}/>{current.title}</span><div><button onClick={()=>close(active)}><Minus size={15}/></button><button onClick={()=>close(active)}><X size={15}/></button></div></div>
      <div className="window-body">
        {active==="files" && <><h3>Quick access</h3><div className="file-list">{["Welcome.txt","Design System","Project Brief.pdf","Screenshots","Nexus Wallpaper.png"].filter(x=>x.toLowerCase().includes(query.toLowerCase())).map(x=><div><FileText/>{x}</div>)}</div></>}
        {active==="notes" && <><h3>My Notes</h3><textarea value={note} onChange={e=>setNote(e.target.value)}/><small>Saved locally on this device</small></>}
        {active==="terminal" && <><h3>NEXUS TERMINAL</h3><pre>{terminal}</pre><form onSubmit={e=>{e.preventDefault();runCommand();}}><span>guest@nexus:~$ </span><input value={command} onChange={e=>setCommand(e.target.value)}/></form></>}
        {active==="calculator" && <><h3>Calculator</h3><output>{calc}</output><div className="keys">{["7","8","9","/","4","5","6","*","1","2","3","-","0",".","AC","+","="].map(k=><button onClick={()=>runCalc(k)}>{k}</button>)}</div></>}
        {active==="calendar" && <><CalendarDays size={32}/><h2>{clock.toLocaleDateString([], {weekday:"long",month:"long",day:"numeric"})}</h2><p>Your schedule, your space.</p></>}
        {active==="settings" && <><h3>Personalization</h3><label className="setting">Dark mode <input type="checkbox" checked={dark} onChange={e=>setDark(e.target.checked)}/></label><label className="setting">Notifications <input type="checkbox" checked={notifications} onChange={e=>setNotifications(e.target.checked)}/></label><label className="setting">Wi-Fi <input type="checkbox" checked={wifi} onChange={e=>setWifi(e.target.checked)}/></label><label className="setting">Battery saver <input type="checkbox" checked={batterySaver} onChange={e=>setBatterySaver(e.target.checked)}/></label><h3>Wallpaper</h3><div className="wallpapers">{["aurora","violet","ocean"].map(w=><button className={wall===w?"selected":""} onClick={()=>setWall(w)}>{w}</button>)}</div></>}
        {active==="about" && <div className="about"><div className="about-mark">N✦</div><h1>NEXUS OS</h1><p>A new space for what comes next.</p><small>VERSION 1.0.0 · WEB EDITION</small><p>Experimental desktop environment for phone, tablet and computer.</p></div>}
      </div>
    </motion.section>}
    <footer className="taskbar"><button onClick={()=>setStart(v=>!v)}><Grid2X2/></button>{apps.slice(0,5).map(({id,icon:AppIcon})=><button className={active===id&&opened.includes(id)?"running":""} onClick={()=>open(id)}><AppIcon/></button>)}<span/><button onClick={()=>setWifi(v=>!v)}><Wifi/></button><button onClick={()=>open("settings")}><Battery/></button><button onClick={()=>open("calendar")}><CalendarDays/></button></footer>
  </main>;
}