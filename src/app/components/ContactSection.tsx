import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import { EMAIL, SOCIALS } from '../content';

const RESUME_URL = '';
const intents = ['👋 Just Saying Hi', '🛠️ Build Something Together', '🏀 Coffee or Hoops in Hanoi'];
const vibes = ['👋 Say hi', '🏀 Good game', '☕ Nice vibe'];

export async function copyEmail() {
  try {
    await navigator.clipboard.writeText(EMAIL);
    return true;
  } catch {
    window.prompt('Copy my email:', EMAIL);
    return false;
  }
}

export function CopyEmail({ toast = false }: { toast?: boolean }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>();
  useEffect(() => () => clearTimeout(timer.current), []);
  return <button className="press copy" onClick={async () => {
    if (!await copyEmail()) return;
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  }}>
    {copied ? <Check size={16}/> : <Copy size={16}/>}
    <span aria-live="polite">{copied && !toast ? 'Copied!' : 'Copy Email'}</span>
    {toast && copied && <span className="copy-toast" role="status">Copied!</span>}
  </button>;
}

function Reaction({ label }: { label: string }) {
  const key = `pkd-vibe:${label}`;
  const [count, setCount] = useState(() => {
    try { return Number(localStorage.getItem(key)) || 0; } catch { return 0; }
  });
  return <button className="press" onClick={() => {
    setCount(count + 1);
    try { localStorage.setItem(key, String(count + 1)); } catch { /* Session only */ }
  }}>{label} <b key={count} aria-live="polite">{count}</b></button>;
}

export function ContactSection() {
  return <section id="contact" className="chapter" style={{ scrollMarginTop: 72 }}>
    <div className="contact-card">
      <h2>Got an idea? <em>Let’s talk.</em></h2>
      <div className="row"><a className="email" href={`mailto:${EMAIL}`}><Mail size={19}/>{EMAIL}</a><CopyEmail toast/></div>
      <details><summary>Start with a subject</summary><div className="row">{intents.map(intent => <a className="press" key={intent} href={`mailto:${EMAIL}?subject=${encodeURIComponent(intent)}`}>{intent}</a>)}</div></details>
      <div className="row socials">{Object.entries(SOCIALS).map(([name, url]) => <a key={name} href={url} target="_blank" rel="noreferrer">{name}<ArrowUpRight size={15}/></a>)}
        {RESUME_URL ? <a href={RESUME_URL}>View Resume</a> : null}
      </div>
      <div className="row reactions"><h3>Leave a Vibe</h3>{vibes.map(label => <Reaction key={label} label={label}/>)}<small>On this device</small></div>
    </div>
  </section>;
}
