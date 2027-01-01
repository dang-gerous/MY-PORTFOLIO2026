import { useEffect, useRef, useState } from 'react';
import { BriefcaseBusiness, Check, Copy, Facebook, Linkedin, Mail, MessageCircle } from 'lucide-react';
import { EMAIL, SOCIALS } from '../content';

const RESUME_URL = '';
const intents = [
  { label: '👋 Just Saying Hi', platform: 'Facebook', icon: Facebook, href: SOCIALS.Facebook },
  { label: '🛠️ Build Something Together', platform: 'Discord', icon: MessageCircle, href: SOCIALS.Discord },
  { label: 'Internships and Offers', frontIcon: BriefcaseBusiness, platform: 'LinkedIn', icon: Linkedin, href: SOCIALS.LinkedIn },
];
const vibes = ['👋 Say hi', '🏀 Good game', '☕ Nice vibe'];

function ContactIntents() {
  return <div className="row">
    {intents.map(({ label, frontIcon: FrontIcon, platform, icon: Icon, href }) => (
      <a key={platform} className="intent" href={href || undefined}
        target={href ? '_blank' : undefined} rel="noreferrer"
        aria-disabled={!href} aria-label={`${label} on ${platform}${href ? '' : ' (coming soon)'}`}>
        <span className="intent-flip">
          <span className="intent-front">{FrontIcon && <FrontIcon size={17} aria-hidden="true"/>}{label}</span>
          <span className="intent-back"><Icon size={18}/>{platform}{!href && ' · coming soon'}</span>
        </span>
      </a>
    ))}
  </div>;
}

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
      <ContactIntents/>
      {RESUME_URL && <div className="row socials"><a href={RESUME_URL}>View Resume</a></div>}
      <div className="row reactions"><h3>Leave a Vibe</h3>{vibes.map(label => <Reaction key={label} label={label}/>)}<small>On this device</small></div>
    </div>
  </section>;
}
