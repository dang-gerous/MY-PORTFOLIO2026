import { useState, useRef, useEffect } from 'react';
import { Search, X, Menu, ArrowDownRight } from 'lucide-react';
import { useIsMobile } from '../hooks/useIsMobile';
import { INTERESTS, NOW, SKILL_CATEGORIES } from '../content';
import { PixelToggle } from './PullCord';
import { experiments } from './WorkSection';

const links = { About: 'about', Work: 'work', Playground: 'game', Contact: 'contact' };
const ALL_ITEMS = [
  { label: 'About Me — Phan Khánh Đăng', id: 'about' },
  { label: 'Education — PTIT & Phan Dinh Phung HS', id: 'education' },
  { label: 'Beyond Code — Photo stack', id: 'gallery' },
  { label: `Now / Currently — ${NOW.building}, music & Hanoi`, id: 'now' },
  { label: 'Tech Skills — Terminal', id: 'skills' },
  { label: 'Skateboard Timeline', id: 'timeline' },
  { label: 'Work — Things I’ve Built', id: 'work' },
  { label: 'StudyMate', id: 'work' },
  { label: 'Basketball & coffee', id: 'about' },
  { label: 'Experiments', id: 'experiments' },
  { label: 'Playground — Circular Pong vs DangBot', id: 'game' },
  { label: 'Contact — Email, Facebook, Discord & LinkedIn internships and offers', id: 'contact' },
  ...experiments.map(({title}) => ({label: title, id: 'experiments'})),
  ...INTERESTS.map(label => ({ label: `Hobbies: ${label}`, id: 'about' })),
  ...SKILL_CATEGORIES.flatMap(cat => cat.skills.map(skill => ({ label: `Skill: ${skill}`, id: 'skills' }))),
];
const normalize = (s: string) => s.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ','d');

export function NavBar() {
  const compact = useIsMobile(960);
  const inlineBulb = useIsMobile(1320);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [donate, setDonate] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const term = normalize(query);
  const matches = ALL_ITEMS.filter(i => normalize(i.label).includes(term))
    .sort((a,b) => Number(normalize(b.label).endsWith(`: ${term}`)) - Number(normalize(a.label).endsWith(`: ${term}`)))
    .slice(0, 6);
  const close = () => { setOpen(false); setMenu(false); setDonate(false); };
  useEffect(() => {
    const shortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setMenu(false); setDonate(false); setOpen(true);
        search.current?.focus();
      }
    };
    document.addEventListener('keydown', shortcut);
    const outside = (e: Event) => { if (!nav.current?.contains(e.target as Node)) close(); };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => { document.removeEventListener('keydown', shortcut); document.removeEventListener('pointerdown', outside); document.removeEventListener('focusin', outside); };
  }, []);
  const jump = (id: string) => {
    close(); setQuery('');
    document.getElementById(id)?.scrollIntoView();
  };
  return <nav className="nav-bar" ref={nav} onKeyDown={e => { if (e.key === 'Escape') close(); }}>
    <div className="nav-inner"><a href="#hero" className="brand" onClick={close}>PKD<em>.</em></a>
      {(!compact || menu) && <div className="nav-panel">
        <div className="nav-links">{Object.entries(links).map(([name,id]) => <a href={`#${id}`} key={id} onClick={close}>{name}</a>)}</div>
        <div className="donation"><button className="donate" aria-expanded={donate} onClick={() => { setDonate(!donate); setOpen(false); }}>☕ Donate</button>
          {donate && <div className="paper qr"><img alt="Donation QR Code" src="/qrcode.jpeg"/><strong>Thanks for the coffee!</strong><small>Scan to donate</small></div>}
        </div>
      </div>}
      <button className="search-toggle" title="Search (Ctrl / ⌘ K)" aria-label="Search portfolio" aria-expanded={open} onClick={() => { setMenu(false); setDonate(false); setOpen(!open); }}>
        {open ? <X size={20}/> : <Search size={20}/>}
      </button>
      {open && (
        <div className="search-box"><Search size={17}/><input ref={search} autoFocus aria-label="Search portfolio" placeholder="Search anything..." value={query}
          onFocus={() => { setOpen(true); setDonate(false); }} onChange={e => { setQuery(e.target.value); setOpen(true); }}
          onKeyDown={e => { if (e.key === 'Enter' && term && matches.length) jump(matches[0].id); }}/>
          {query && <button aria-label="Clear search" onClick={() => setQuery('')}><X size={16}/></button>}
          {term && <div className="paper results">
            {!matches.length && <p role="status">No matches found for '{query}'</p>}
            {(matches.length ? matches : ALL_ITEMS.filter(i => ['skills', 'work', 'game'].includes(i.id)).slice(0, 3)).map(item => <button key={item.label} onClick={() => jump(item.id)}>{item.label}<ArrowDownRight size={16}/></button>)}
          </div>}
        </div>
      )}
      {inlineBulb && <PixelToggle/>}
      {compact && <button className="hamburger" aria-label="Toggle navigation" aria-expanded={menu} onClick={() => {
        close();
        setMenu(!menu);
      }}>{menu ? <X/> : <Menu/>}</button>}
    </div>
  </nav>;
}
