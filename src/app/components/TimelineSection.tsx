import { useState, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useTheme } from '../context/ThemeContext';
import { useIsMobile } from '../hooks/useIsMobile';

const ACCENT = '#C62828';
const travelTime = 0.52;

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
  const [{ active, direction }, setPosition] = useState({ active: milestones.length - 1, direction: 0 });
  const moveTo = (index: number) => {
    setPosition(previous => previous.active === index ? previous : {
      active: index,
      direction: Math.sign(index - previous.active),
    });
  };
  const refs = useRef<(HTMLButtonElement|null)[]>([]);
  const reduced = useReducedMotion();
  const flip = !reduced && direction !== 0 && active === milestones.length - 1;
  const board = (
    <motion.span
      style={{ display: 'block', transformPerspective: 480 }}
      animate={!flip ? {} : isMobile ? {
        x: [0, -10, -8, 2, 0],
        rotateY: [0, 65, 295, 360, 360],
      } : {
        y: [0, -25, -25, 2, 0],
        rotateX: [0, 65, 295, 360, 360],
        rotate: [0, -10, 6, -2, 0],
      }}
      transition={{ delay: travelTime, duration: 0.64, times: [0, 0.25, 0.65, 0.88, 1] }}
    >
      <SkateboardSVG isDark={theme.isDark}/>
    </motion.span>
  );
  const select = (i:number) => {
    const next = (i + milestones.length) % milestones.length;
    moveTo(next);
    refs.current[next]?.focus({preventScroll: !isMobile});
  };
  const card = (i:number) => {
    const m = milestones[i];
    return (
      <div className="milestone">
        <time dateTime={m.year}>{m.year}</time>
        <article className="paper">
          <h3>{m.icon} {m.title}</h3>
          <p>{m.description}</p>
        </article>
      </div>
    );
  };
  return <section className="chapter" id="timeline" style={{scrollMarginTop:72}} onKeyDown={e=>{
    if (e.key==='ArrowLeft'||e.key==='ArrowRight') { e.preventDefault(); select(active+(e.key==='ArrowRight'?1:-1)); }
  }}>
    <div className="timeline-heading"><h2>A life on the <em>board.</em></h2>
    <div className="row"><button className="press" onClick={()=>select(active-1)}>&lt; Prev</button><button className="press" onClick={()=>select(active+1)}>Next &gt;</button></div></div>
    <div className="rail">
      {!isMobile && (
        <motion.div className="board" aria-hidden="true" initial={false}
          animate={{ left: `${active * 100 / (milestones.length - 1)}%` }}
          transition={{ duration: reduced ? 0 : travelTime, ease: [0.32, 0, 0.18, 1] }}>
          <motion.div key={active}
            animate={reduced || !direction ? {} : {
              y: [0, -13, -5, 2, 0],
              rotate: [0, -12 * direction, 5 * direction, -2 * direction, 0],
            }}
            transition={{ duration: travelTime, times: [0, 0.3, 0.65, 0.83, 1] }}>
            {board}
          </motion.div>
        </motion.div>
      )}
      {milestones.map((m,i)=><div className="stop" key={m.title}>
        <button ref={el=>{refs.current[i]=el;}} aria-label={`${m.year}: ${m.title}`} aria-pressed={active===i} onFocus={()=>moveTo(i)} onMouseEnter={()=>!isMobile&&moveTo(i)} onClick={()=>moveTo(i)}>
          {isMobile && active===i ? (
            <motion.div className="mobile-board" aria-hidden="true"
              layoutId={reduced ? undefined : 'timeline-board'}
              transition={{ duration: travelTime, ease: [0.32, 0, 0.18, 1] }}>
              {board}
            </motion.div>
          ) : <i/>}
        </button>{isMobile && card(i)}</div>)}
    </div>
    {!isMobile && <div aria-live="polite">{card(active)}</div>}
  </section>;
}
