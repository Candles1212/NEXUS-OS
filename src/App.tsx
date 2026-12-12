import { useEffect, useState } from "react";
import { motion, AnimatePresence, useDragControls } from "framer-motion";
import { Activity, Battery, Calculator, CalendarDays, FileText, Folder, Grid2X2, HardDrive, Search, Settings, ShieldCheck, Sparkles, Terminal, Wifi, X, Minus, Maximize2, StickyNote, Plus, Trash2 } from "lucide-react";

type AppId = "files" | "notes" | "terminal" | "calculator" | "calendar" | "settings" | "about";
type VirtualFile = { id: string; name: string; kind: "file" | "folder"; updatedAt: number; content: string };
const apps: { id: AppId; title: string; icon: typeof Folder }[] = [
  { id: "files", title: "File Explorer", icon: Folder }, { id: "notes", title: "Nexus Notes", icon: StickyNote },
  { id: "terminal", title: "Terminal", icon: Terminal }, { id: "calculator", title: "Calculator", icon: Calculator },
  { id: "calendar", title: "Calendar", icon: CalendarDays }, { id: "settings", title: "Settings", icon: Settings },
  { id: "about", title: "About NEXUS", icon: Sparkles }
];
const seedFiles: VirtualFile[] = [
  { id: "welcome", name: "Welcome.txt", kind: "file", updatedAt: Date.now(), content: "Welcome to NEXUS OS!\nThis is your private browser-based workspace." },
  { id: "documents", name: "Documents", kind: "folder", updatedAt: Date.now(), content: "" },
  { id: "projects", name: "Projects", kind: "folder", updatedAt: Date.now(), content: "" },
  { id: "wallpaper", name: "Nexus Wallpaper.png", kind: "file", updatedAt: Date.now(), content: "Demo image placeholder" }
];
const DB_NAME = "nexus-os-storage";
function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore("files", { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function readFiles(): Promise<VirtualFile[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const request = db.transaction("files", "readonly").objectStore("files").getAll();
    request.onsuccess = () => { resolve(request.result.length ? request.result : seedFiles); db.close(); };
    request.onerror = () => { reject(request.error); db.close(); };
  });
}
async function writeFile(file: VirtualFile): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("files", "readwrite"); tx.objectStore("files").put(file);
    tx.oncomplete = () => { db.close(); resolve(); }; tx.onerror = () => { db.close(); reject(tx.error); };
  });
}
async function removeFile(id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("files", "readwrite"); tx.objectStore("files").delete(id);
    tx.oncomplete = () => { db.close(); resolve(); }; tx.onerror = () => { db.close(); reject(tx.error); };
  });
}
function calculate(expression: string): number {
  const tokens = expression.match(/\d+(?:\.\d+)?|[()+\-*/%]/g) ?? [];
  if (tokens.join("") !== expression.replace(/\s/g, "") || !tokens.length) throw new Error("Invalid expression");
  let i = 0;
  const factor = (): number => {
    const token = tokens[i++];
    if (token === "+" || token === "-") { const value = factor(); return token === "-" ? -value : value; }
    if (token === "(") { const value = sum(); if (tokens[i++] !== ")") throw new Error("Missing )"); return value; }
    const value = Number(token); if (!Number.isFinite(value)) throw new Error("Invalid number"); return value;
  };
  const product = (): number => {
    let value = factor();
    while (["*", "/", "%"].includes(tokens[i])) {
      const op = tokens[i++]; const right = factor();
      if ((op === "/" || op === "%") && right === 0) throw new Error("Cannot divide by zero");
      value = op === "*" ? value * right : op === "/" ? value / right : value % right;
    }
    return value;
  };
  const sum = (): number => {
    let value = product();
    while (tokens[i] === "+" || tokens[i] === "-") { const op = tokens[i++]; const right = product(); value = op === "+" ? value + right : value - right; }
    return value;
  };
  const result = sum(); if (i !== tokens.length || !Number.isFinite(result)) throw new Error("Invalid expression"); return result;
}

export default function App() {
  const dragControls = useDragControls();
  const [boot, setBoot] = useState(true);
  const [opened, setOpened] = useState<AppId[]>([]);
  const [minimized, setMinimized] = useState<AppId[]>([]);
  const [maximized, setMaximized] = useState<AppId[]>([]);
  const [active, setActive] = useState<AppId>("about");
  const [start, setStart] = useState(false);
  const [query, setQuery] = useState("");
  const [note, setNote] = useState(() => localStorage.getItem("nexus-note") ?? "Welcome to NEXUS OS.\n\nYour ideas live here. Start building something brilliant.");
  const [dark, setDark] = useState(true);
  const [wall, setWall] = useState("aurora");
  const [wifi, setWifi] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [batterySaver, setBatterySaver] = useState(false);
  const [terminal, setTerminal] = useState("NEXUS Terminal [Version 1.1.0]\nType help to see available commands.");
  const [command, setCommand] = useState("");
  const [calc, setCalc] = useState("0");
  const [clock, setClock] = useState(new Date());
  const [files, setFiles] = useState<VirtualFile[]>([]);
  const [storageReady, setStorageReady] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [newFileName, setNewFileName] = useState("");
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [fileDraft, setFileDraft] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setBoot(false), 900);
    const tick = setInterval(() => setClock(new Date()), 1000);
    return () => { clearTimeout(timer); clearInterval(tick); };
  }, []);
  useEffect(() => { localStorage.setItem("nexus-note", note); }, [note]);
  useEffect(() => {
    readFiles().then(async saved => {
      setFiles(saved); setStorageReady(true);
      if (saved.length === seedFiles.length && saved.every((file, i) => file.id === seedFiles[i].id)) {
        await Promise.all(saved.map(writeFile));
      }
    }).catch(() => setStorageError("Browser storage is unavailable. Try a supported browser with site storage enabled."));
  }, []);

  const open = (id: AppId) => {
    setOpened(old => old.includes(id) ? old : [...old, id]);
    setMinimized(old => old.filter(item => item !== id));
    setActive(id); setStart(false);
  };
  const close = (id: AppId) => {
    setOpened(old => old.filter(item => item !== id));
    setMinimized(old => old.filter(item => item !== id));
    setMaximized(old => old.filter(item => item !== id));
  };
  const minimize = (id: AppId) => setMinimized(old => old.includes(id) ? old : [...old, id]);
  const toggleMaximize = (id: AppId) => setMaximized(old => old.includes(id) ? old.filter(item => item !== id) : [...old, id]);
  const addFile = async () => {
    const name = newFileName.trim();
    if (!name || !storageReady) return;
    const file: VirtualFile = { id: crypto.randomUUID(), name, kind: "file", updatedAt: Date.now(), content: "" };
    try { await writeFile(file); setFiles(old => [...old, file]); setNewFileName(""); }
    catch { setStorageError("Could not save this item. Check browser storage permissions."); }
  };
  const saveSelectedFile = async () => {
    const selected = files.find(file => file.id === selectedFileId);
    if (!selected) return;
    const updated = { ...selected, content: fileDraft, updatedAt: Date.now() };
    try { await writeFile(updated); setFiles(old => old.map(file => file.id === updated.id ? updated : file)); }
    catch { setStorageError("Could not save this file."); }
  };
  const deleteFile = async (file: VirtualFile) => {
    try { await removeFile(file.id); setFiles(old => old.filter(item => item.id !== file.id)); if (selectedFileId === file.id) setSelectedFileId(null); }
    catch { setStorageError("Could not delete this item."); }
  };
  const runCommand = () => {
    const c = command.trim().toLowerCase(); if (!c) return;
    const responses: Record<string, string> = {
      help: "Available commands: help, about, date, whoami, ls, clear, neofetch",
      about: "NEXUS OS 1.1 — a browser-based desktop simulation.", whoami: "guest@nexus",
      ls: files.map(file => file.name).join("  ") || "(empty)", neofetch: "✦ NEXUS OS 1.1 | Web Runtime | React + TypeScript"
    };
    setTerminal(old => c === "clear" ? "" : old + "\n\nguest@nexus:~$ " + c + "\n" + (c === "date" ? new Date().toString() : responses[c] ?? "Command not found: " + c));
    setCommand("");
  };
  const runCalc = (key: string) => {
    if (key === "AC") return setCalc("0");
    if (key === "=") { try { setCalc(String(Number(calculate(calc).toFixed(8)))); } catch { setCalc("Error"); } return; }
    setCalc(old => old === "0" || old === "Error" ? key : old + key);
  };

  if (boot) return <div className="boot"><div className="logo">N<span>✦</span></div><h2>NEXUS OS</h2><div className="loader" /><small>INITIALIZING YOUR SPACE</small></div>;
  const current = apps.find(app => app.id === active)!; const Icon = current.icon;
  return <main className={`os ${dark ? "dark" : "light"} wall-${wall}`}>
    <header className="topbar">
      <button className="brand" onClick={() => setStart(value => !value)}><span className="brand-mark">N</span> NEXUS <small>OS</small></button>
      <div className="online"><i /> SYSTEM ONLINE / WORKSPACE 01</div>
      <div className="top-right"><span>{clock.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span><button onClick={() => open("settings")}>H</button></div>
    </header>
    <section className="desktop-icons">
      {apps.slice(0, 5).map(({ id, title, icon: AppIcon }) => <button key={id} onClick={() => open(id)}><AppIcon /><span>{title}</span></button>)}
    </section>
    <section className="welcome">
      <div className="eyebrow"><Sparkles size={14} /> YOUR DIGITAL SPACE</div>
      <h1>Make room<br />for <em>possibility.</em></h1><p>A calmer workspace for ambitious ideas.</p>
      <button className="text-button" onClick={() => open("about")}>Explore NEXUS ↗</button>
      <div className="status"><div><Activity /> Runtime <b>Stable</b></div><div><HardDrive /> Local storage <b>{storageReady ? "Ready" : "Loading"}</b></div><div><ShieldCheck /> Security <b>Local only</b></div></div>
    </section>
    <AnimatePresence>
      {start && <motion.div className="start-menu" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}>
        <div className="menu-head"><b>Welcome back</b><button onClick={() => setStart(false)}><X /></button></div>
        <label className="search"><Search /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search apps..." /></label>
        <div className="app-grid">{apps.filter(app => app.title.toLowerCase().includes(query.toLowerCase())).map(({ id, title, icon: AppIcon }) => <button key={id} onClick={() => open(id)}><AppIcon /><span>{title}</span></button>)}</div>
        <small>NEXUS local session</small>
      </motion.div>}
    </AnimatePresence>
    {opened.includes(active) && !minimized.includes(active) && <motion.section key={active} className={`window ${maximized.includes(active) ? "maximized" : ""}`} drag={!maximized.includes(active)} dragListener={false} dragControls={dragControls} dragMomentum={false} initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }}>
      <div className="window-head" onPointerDown={event => { if (!maximized.includes(active) && !(event.target as HTMLElement).closest("button")) dragControls.start(event.nativeEvent); }}>
        <span><Icon size={16} />{current.title}</span>
        <div className="window-actions"><button aria-label="Minimize" title="Minimize" onClick={() => minimize(active)}><Minus size={15} /></button><button aria-label={maximized.includes(active) ? "Restore" : "Maximize"} title={maximized.includes(active) ? "Restore" : "Maximize"} onClick={() => toggleMaximize(active)}><Maximize2 size={14} /></button><button aria-label="Close" title="Close" onClick={() => close(active)}><X size={15} /></button></div>
      </div>
      <div className="window-body">
        {active === "files" && <><div className="file-toolbar"><div><h3>My files</h3><small>Virtual storage · saved in this browser</small></div><span><HardDrive size={16} /> {files.length} items</span></div>
          <form className="new-file" onSubmit={event => { event.preventDefault(); void addFile(); }}><input value={newFileName} onChange={event => setNewFileName(event.target.value)} placeholder="New file name..." aria-label="New file name" /><button disabled={!newFileName.trim() || !storageReady}><Plus size={16} /> Create</button></form>
          {storageError && <p className="storage-error">{storageError}</p>}
          <div className="file-list">{files.filter(file => file.name.toLowerCase().includes(query.toLowerCase())).map(file => <div className={`file-row ${selectedFileId === file.id ? "file-selected" : ""}`} key={file.id}><FileText /><button className="file-open" onClick={() => { setSelectedFileId(file.id); setFileDraft(file.content); }}><span>{file.name}<small>{file.kind} · {new Date(file.updatedAt).toLocaleDateString()}</small></span></button><button aria-label={`Delete ${file.name}`} onClick={() => void deleteFile(file)}><Trash2 size={15} /></button></div>)}</div>
          {files.some(file => file.id === selectedFileId) && <section className="file-editor"><div className="file-editor-head"><b>{files.find(file => file.id === selectedFileId)?.name}</b><button onClick={() => void saveSelectedFile()}>Save changes</button></div><textarea value={fileDraft} onChange={event => setFileDraft(event.target.value)} aria-label="File contents" placeholder="Write your file contents..." /></section>}
          <small className="hint">This is simulated file storage, not access to your phone or computer files.</small>
        </>}
        {active === "notes" && <><h3>My Notes</h3><textarea value={note} onChange={event => setNote(event.target.value)} /><small>Auto-saved in this browser</small></>}
        {active === "terminal" && <><h3>NEXUS TERMINAL</h3><pre>{terminal}</pre><form className="terminal-form" onSubmit={event => { event.preventDefault(); runCommand(); }}><span>guest@nexus:~$ </span><input value={command} onChange={event => setCommand(event.target.value)} /></form></>}
        {active === "calculator" && <><h3>Calculator</h3><output>{calc}</output><div className="keys">{["7", "8", "9", "/", "4", "5", "6", "*", "1", "2", "3", "-", "0", ".", "(", ")", "%", "AC", "+", "="].map(key => <button key={key} onClick={() => runCalc(key)}>{key}</button>)}</div></>}
        {active === "calendar" && <><CalendarDays size={32} /><h2>{clock.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" })}</h2><p>Your schedule, your space.</p></>}
        {active === "settings" && <><h3>Personalization</h3><label className="setting">Dark mode <input type="checkbox" checked={dark} onChange={event => setDark(event.target.checked)} /></label><label className="setting">Notifications <input type="checkbox" checked={notifications} onChange={event => setNotifications(event.target.checked)} /></label><label className="setting">Wi-Fi <input type="checkbox" checked={wifi} onChange={event => setWifi(event.target.checked)} /></label><label className="setting">Battery saver <input type="checkbox" checked={batterySaver} onChange={event => setBatterySaver(event.target.checked)} /></label><h3>Wallpaper</h3><div className="wallpapers">{["aurora", "violet", "ocean"].map(value => <button key={value} className={wall === value ? "selected" : ""} onClick={() => setWall(value)}>{value}</button>)}</div></>}
        {active === "about" && <div className="about"><div className="about-mark">N✦</div><h1>NEXUS OS</h1><p>A new space for what comes next.</p><small>VERSION 1.1.0 · WEB EDITION</small><p>Experimental desktop environment for phone, tablet and computer.</p></div>}
      </div>
    </motion.section>}
    <footer className="taskbar"><button aria-label="Start menu" onClick={() => setStart(value => !value)}><Grid2X2 /></button>
      {apps.slice(0, 5).map(({ id, icon: AppIcon }) => <button key={id} title={apps.find(app => app.id === id)?.title} className={active === id && opened.includes(id) && !minimized.includes(id) ? "running" : ""} onClick={() => open(id)}><AppIcon /></button>)}
      <span /><button aria-label="Toggle Wi-Fi" onClick={() => setWifi(value => !value)}><Wifi /></button><button aria-label="Settings" onClick={() => open("settings")}><Battery /></button><button aria-label="Calendar" onClick={() => open("calendar")}><CalendarDays /></button>
    </footer>
  </main>;
}
