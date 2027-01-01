import { useState, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useTheme } from '../context/ThemeContext';
import { useIsMobile } from '../hooks/useIsMobile';

const ACCENT = '#C62828';

const milestones = [
  { year: '2007', title: 'Born in Vietnam', description: 'Came into the world in Hanoi — the city of peace.', icon: '🍼' },
  { year: '2021', title: 'First Computer', description: 'My big bro surprised me with a Macbook and I immediately fell down the rabbit hole of the internet.', icon: '💻' },
  { year: '2022', title: 'High School', description: 'Entered Phan Dinh Phung HS — discovered math, competitions and problem-solving.', icon: '📚' },
  { year: '2022', title: 'First Code', description: 'Wrote my first lines of C when bored. The gateway was open.', icon: '🐍' },
  { year: '2025', title: 'Graduated HS', description: 'Finished Phan Dinh Phung with strong results. Onto the next chapter.', icon: '🎓' },
  { year: '2025', title: 'University', description: 'Enrolled in Computer Science at PTIT. The real journey begins.', icon: '🏫' },
  { year: '2026', title: 'Building Things', description: 'Started shipping real projects — web apps, games, and this portfolio.', icon: '🛠️' },
];

function SkateboardSVG({ isDark }: { isDark: boolean }) {
  const deck = isDark ? '#F9F8F3' : '#13101C';
  return (
    <svg viewBox="0 0 130 48" width="110" height="40" style={{ display: 'block' }}>
      <path d="M12 16 Q16 10 26 14 L104 14 Q114 10 118 16 L118 24 Q114 28 104 26 L26 26 Q16 28 12 24 Z" fill={deck} />
      <path d="M40 17 L90 17" stroke={ACCENT} strokeWidth="2.5" strokeLinecap="round" />
      <rect x="94" y="26" width="16" height="5" rx="2" fill="#555" />
      <rect x="20" y="26" width="16" height="5" rx="2" fill="#555" />
      <circle cx="103" cy="37" r="9" fill={ACCENT} />
      <circle cx="103" cy="37" r="4" fill={deck} />
      <circle cx="103" cy="37" r="1.5" fill="#888" />
      <circle cx="27" cy="37" r="9" fill={ACCENT} />
      <circle cx="27" cy="37" r="4" fill={deck} />
      <circle cx="27" cy="37" r="1.5" fill="#888" />
      <path d="M12 20 L6 12" stroke={deck} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function TimelineSection() {
  const { theme } = useTheme();
  const isMobile = useIsMobile();
  const [active, set] = useState(milestones.length - 1);
  const refs = useRef<(HTMLButtonElement|null)[]>([]);
  const reduced = useReducedMotion();
  const select = (i:number) => {
    const next = (i + milestones.length) % milestones.length;
    set(next);
    refs.current[next]?.focus({preventScroll: !isMobile});
  };
  const card = (i:number) => {
    const m = milestones[i];
    return <article className="paper"><h3>{m.icon} {m.year} · {m.title}</h3><p>{m.description}</p></article>;
  };
  return <section className="chapter" id="timeline" style={{scrollMarginTop:72}} onKeyDown={e=>{
    if (e.key==='ArrowLeft'||e.key==='ArrowRight') { e.preventDefault(); select(active+(e.key==='ArrowRight'?1:-1)); }
  }}>
    <div className="kicker">My journey</div><h2>A Life on the <em>Board</em></h2>
    <div className="row"><button className="press" onClick={()=>select(active-1)}>&lt; Prev</button><button className="press" onClick={()=>select(active+1)}>Next &gt;</button></div>
    <div className="rail">
      {!isMobile && <motion.div className="board" initial={false} animate={{left:`${active*100/(milestones.length-1)}%`}} transition={reduced?{duration:0}:{type:'spring',stiffness:180,damping:24}}><SkateboardSVG isDark={theme.isDark}/></motion.div>}
      {milestones.map((m,i)=><div className="stop" key={m.title}>
        <button ref={el=>{refs.current[i]=el;}} aria-label={`${m.year}: ${m.title}`} aria-pressed={active===i} onFocus={()=>set(i)} onMouseEnter={()=>!isMobile&&set(i)} onClick={()=>set(i)}>
          {isMobile && active===i ? <SkateboardSVG isDark={theme.isDark}/> : <i/>}{!isMobile && <span>{m.year}</span>}
        </button>{isMobile && card(i)}</div>)}
    </div>
    {!isMobile && <div aria-live="polite">{card(active)}</div>}
  </section>;
}
