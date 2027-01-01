import { useEffect, useState } from 'react';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { NavBar } from './components/NavBar';
import { HeroSection } from './components/HeroSection';
import { TimelineSection } from './components/TimelineSection';
import { WorkSection } from './components/WorkSection';
import { PongSection } from './components/PongSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { PullCord } from './components/PullCord';
import { AudioPlayer } from './components/AudioPlayer';
import { useIsMobile } from './hooks/useIsMobile';

function Divider() {
  const { theme } = useTheme();
  return (
    <div style={{
      height: '2px',
      background: `repeating-linear-gradient(90deg, ${theme.border} 0px, ${theme.border} 12px, transparent 12px, transparent 24px)`,
      opacity: theme.isDark ? 0.25 : 0.13,
      margin: '0 0 16px 0',
    }} />
  );
}

function BackToTop() {
  const { theme } = useTheme();
  const [visible, setVisible] = useState(false);
  const [hov, setHov] = useState(false);

  useEffect(() => {
    const hero = document.getElementById('hero');
    if (!hero) return;
    const obs = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting),
      { threshold: 0 }
    );
    obs.observe(hero);
    return () => obs.disconnect();
  }, []);

  if (!visible) return null;

  return (
    <button
      onClick={() => window.scrollTo({ top: 0 })}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      aria-label="Back to top"
      style={{
        position: 'fixed',
        bottom: 28,
        right: 28,
        zIndex: 200,
        width: 44,
        height: 44,
        borderRadius: '50%',
        background: hov ? '#C62828' : theme.card,
        border: `2px solid ${theme.border}`,
        boxShadow: hov ? `3px 3px 0 #C62828` : `3px 3px 0 ${theme.border}`,
        color: hov ? '#fff' : theme.text,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: hov ? 'translate(-1px,-1px)' : 'none',
        transition: 'all 0.15s ease',
      }}
    >
      <svg width={16} height={16} viewBox="0 0 16 16" fill="none">
        <path d="M8 12V4M8 4L4 8M8 4L12 8" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

function AppInner() {
  const { theme } = useTheme();
  const isMobile = useIsMobile();

  const compact = useIsMobile(1320);
  const [track,select]=useState(0);
  const [playing,setPlaying]=useState(false);
  const [vectors,setVectors]=useState(false);
  const math={vectors,toggle:()=>setVectors(v=>!v)};
  const hide=isMobile && playing;
  return <div className="portfolio" data-dark={theme.isDark} style={{
    '--paper':theme.bg,'--ink':theme.text,'--card':theme.card,'--red':theme.accent,
    '--muted':theme.muted,'--line':theme.border,'--hard':theme.shadow(),
  } as React.CSSProperties}>
    <NavBar/>{!compact && <PullCord/>}
    <div hidden={hide}><AudioPlayer index={track} select={select}/><BackToTop/></div>
    <main>
      <HeroSection track={track}/><Divider/>
      <TimelineSection/><Divider/>
      <WorkSection {...math}/><Divider/>
      <PongSection {...math} onActive={setPlaying}/><Divider/>
      <ContactSection/>
    </main>
    <Footer/>
  </div>;
}

export default function App() {
  return (
    <ThemeProvider>
      <AppInner />
    </ThemeProvider>
  );
}
