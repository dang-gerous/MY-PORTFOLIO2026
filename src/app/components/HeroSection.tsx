import { useEffect, useState, type PointerEvent } from 'react';
import { ArrowDownRight, ArrowUpRight, Camera, ChevronLeft, ChevronRight, GraduationCap, Headphones, Mail, MapPin, Radio, Terminal, User, Wrench, Zap, Flag } from 'lucide-react';
import confetti from 'canvas-confetti';
import { EMAIL, INTERESTS, NOW, PLAYLIST, SKILL_CATEGORIES, SOCIALS } from '../content';
import { copyEmail, CopyEmail } from './ContactSection';
import portrait from '../../imports/portrait.jpg';
import school from '../../imports/image.png';
import university from '../../imports/image-1.png';

const GALLERY_IMAGES = [
  { src: '/coffeejob.JPG', caption: 'My barista era, one shift at a time.' },
  { src: '/ball.jpeg', caption: 'One more game before we head home.' },
  { src: '/food.jpeg', caption: 'The best kind of late-night study fuel.' },
  { src: '/scene.JPG', caption: 'The long way home through Hanoi.' },
  { src: '/cat.jpeg', caption: 'My code reviewer, asleep on the job.' },
];

function HanoiClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return <div className="hanoi"><strong><MapPin size={16}/> Hanoi, Vietnam</strong>
    <time>{now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Ho_Chi_Minh' })} ICT</time></div>;
}

function Sticker() {
  return <svg className="smile" aria-hidden="true" viewBox="0 0 100 100" fill="#13101C" stroke="#13101C" strokeWidth="3" strokeLinejoin="round">
    <path fill="#FFD44C" d="M50 3 60 17 75 9 76 27 94 27 86 43 99 54 82 61 87 80 68 77 62 96 49 83 34 96 30 78 10 81 16 62 1 54 14 43 6 25 25 27 27 8 41 18Z"/>
    <ellipse cx="41" cy="41" rx="2" ry="7"/><ellipse cx="60" cy="41" rx="2" ry="7"/>
    <path d="M30 55Q49 86 71 55M27 58l6-6M67 52l7 6" fill="none" strokeWidth="4" strokeLinecap="round"/>
  </svg>;
}

const commands = ['whoami', 'skills', 'hobbies', 'playlist', 'play pong', 'coffee', 'clear'];
function TerminalSkills({ track }: { track: number }) {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [showSkills, setShowSkills] = useState(true);
  const run = async (line: string) => {
    const cmd = line.trim().toLowerCase();
    setInput('');
    if (!cmd) return;
    switch (cmd) {
      case 'clear': setShowSkills(false); setOutput(''); break;
      case 'skills': setShowSkills(true); setOutput(''); break;
      case 'whoami': setOutput('Phan Khánh Đăng / CS student at PTIT / Hanoi'); break;
      case 'hobbies': setOutput(INTERESTS.join(' · ')); break;
      case 'playlist': setOutput(PLAYLIST.map((t,i) => `${i === track ? '> ' : ''}${t.title} — ${t.artist}`).join('\n')); break;
      case 'play pong': document.getElementById('game')?.scrollIntoView(); setOutput('First to 3 wins.'); break;
      case 'coffee': {
        const copied = copyEmail();
        confetti({ particleCount: 72, spread: 80, disableForReducedMotion: true });
        setOutput(await copied ? `Copied! ${EMAIL}` : EMAIL); break;
      }
      default: setOutput('Unknown command. Try one below.');
    }
  };
  return <article className="paper terminal" id="skills">
    <h3><Terminal/>Tech Skills<span aria-hidden="true"><i/><i/><i/></span></h3>
    <div className="shell">
      {showSkills && SKILL_CATEGORIES.map(cat => <div className="skill-line" key={cat.prefix}>
        <span>{cat.prefix}</span><div>{cat.skills.map(skill => <b key={skill} style={{ color: cat.color, background: `${cat.color}14`, borderColor: `${cat.color}55` }}>{skill}</b>)}</div>
      </div>)}
      <output aria-live="polite">{output}</output>
      <form onSubmit={e => { e.preventDefault(); run(input); }}><span>dang@ptit:~$</span><input aria-label="Terminal command" placeholder="type a command…" autoComplete="off" spellCheck={false} value={input} onChange={e => setInput(e.target.value)}/></form>
      <div className="commands">{commands.map(cmd => <button key={cmd} onClick={() => run(cmd)}>{cmd}</button>)}</div>
    </div>
  </article>;
}

function SmartStack() {
  const [index, setIndex] = useState(0);
  const [start, setStart] = useState<number | null>(null);
  const [drag, setDrag] = useState(0);
  const n = GALLERY_IMAGES.length;
  const move = (delta: number) => setIndex(i => (i + delta + n) % n);
  const reset = () => { setDrag(0); setStart(null); };
  function finish(e: PointerEvent) {
    if (start !== null && Math.abs(e.clientX - start) > 42) move(e.clientX < start ? 1 : -1);
    reset();
  }
  return <article className="paper gallery" id="gallery">
    <h3><Camera/>Beyond Code<small aria-live="polite">{index + 1} / {n}</small></h3>
    <div className="stack" style={{ touchAction: 'pan-y' }}
      onPointerDown={e => { if (e.isPrimary) { e.currentTarget.setPointerCapture(e.pointerId); setStart(e.clientX); } }}
      onPointerMove={e => { if (start !== null) setDrag(e.clientX - start); }} onPointerUp={finish} onPointerCancel={reset}>
      {GALLERY_IMAGES.map((photo, i) => {
        const offset = (i - index + n) % n;
        const x = offset ? 0 : Math.min(90, Math.max(-90, drag));
        return <img key={photo.src} alt={photo.caption} aria-hidden={offset !== 0} loading="lazy" decoding="async" src={photo.src} draggable={false}
          style={{ zIndex: n - offset, transform: `translateX(${x}px) rotate(${offset ? offset % 2 ? 4 : -3 : x / 18}deg)`, transition: !offset && start !== null ? 'none' : undefined }}/>
      })}
    </div>
    <p>{GALLERY_IMAGES[index].caption}</p>
    <div className="pagination"><button aria-label="Previous photo" onClick={() => move(-1)}><ChevronLeft size={17}/></button>
      {GALLERY_IMAGES.map((photo, i) => <button key={photo.src} aria-label={`Show photo ${i + 1}: ${photo.caption}`} aria-pressed={i === index} onClick={() => setIndex(i)}><i/></button>)}
      <button aria-label="Next photo" onClick={() => move(1)}><ChevronRight size={17}/></button></div>
  </article>;
}

export function HeroSection({ track }: { track: number }) {
  return <section id="hero" style={{ scrollMarginTop: 72 }}>
    <header className="masthead"><h1>Phan Khánh <em>Đăng<svg aria-hidden="true" viewBox="0 0 200 16" fill="none" preserveAspectRatio="none"><path d="M4 12Q78 -2 196 6Q119 5 52 14" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/></svg></em></h1><Sticker/><HanoiClock/></header>
    <div className="bento">
      <article className="paper portrait"><img src={portrait} alt="Phan Khánh Đăng" fetchPriority="high"/>
        <span className="online"><i/>Online</span>
        <div><strong>CS Student & Maker</strong><a href={SOCIALS.GitHub} target="_blank" rel="noreferrer">@dang-gerous <ArrowUpRight size={15}/></a></div>
      </article>
      <article className="paper about" id="about"><h3><User/>About Me</h3>
        <h2>Hey, I’m Đăng!</h2>
        <p>I’m a CS student at <strong>PTIT</strong> in Hanoi. I build things I wish I had, usually way past midnight.</p>
        <p>When I’m not tweaking a button’s bounce, I’m shooting hoops, hunting down good coffee, or negotiating with my cat.</p>
        <div className="interests">{INTERESTS.map(item => <span key={item}>{item}</span>)}</div>
      </article>
      <SmartStack/>
      <article className="paper education" id="education"><h3><GraduationCap/>Education</h3>
        <div><img src={school} alt="Phan Dinh Phung HS"/><div><strong>Phan Dinh Phung HS</strong><small>High school · Hanoi</small><span>Graduated 2025</span></div></div>
        <div><img src={university} alt="PTIT"/><div><strong>Computer Science</strong><small>B.Sc. at PTIT · 2025 – 2030</small><span>2nd year · 3.4 GPA</span></div></div>
        <a className="press primary" href="#contact">Open to Internships & Collabs <ArrowDownRight size={16}/></a>
      </article>
      <TerminalSkills track={track}/>
      <article className="paper now" id="now"><h3><Radio/>Now / Currently</h3>
        {([['Building', NOW.building, Wrench], ['Listening to', PLAYLIST[track].title, Headphones], ['Into right now', NOW.into, Zap], ['Sidequest', NOW.sidequest, Flag]] as const).map(([label, value, Icon]) =>
          <div key={label}><Icon size={17}/><div><b>{label}</b><p>{value}</p></div></div>)}
      </article>
      <div className="paper online-links row"><h3>Find me online</h3>{Object.entries(SOCIALS).map(([label, url]) => <a key={label} href={url} target="_blank" rel="noreferrer">{label}<ArrowUpRight size={15}/></a>)}<a href={`mailto:${EMAIL}`}><Mail size={16}/>Email</a><CopyEmail/></div>
    </div>
  </section>;
}
