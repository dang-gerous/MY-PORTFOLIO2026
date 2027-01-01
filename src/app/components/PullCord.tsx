import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';

const CORD_REST = 90;
const CORD_PULLED = 136;
const SWING_RADIUS = 145;
const MAX_ANGLE = 24;

export function PullCord() {
  const { theme, toggle } = useTheme();
  const [angle, setAngle] = useState(0);
  const [pulled, pull] = useState(false);
  const timer = useRef<number>();
  const mountRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const move = (e:MouseEvent) => {
      if (!mountRef.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const rect = mountRef.current.getBoundingClientRect();
      const dx = e.clientX - rect.left - rect.width / 2;
      const distance = Math.hypot(dx,e.clientY-rect.top);
      setAngle(dx / SWING_RADIUS * MAX_ANGLE * Math.sqrt(Math.max(0,1-distance/SWING_RADIUS)));
    };
    window.addEventListener('mousemove',move);
    return () => { window.removeEventListener('mousemove',move); clearTimeout(timer.current); };
  },[]);
  const handleClick = () => {
    toggle();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    pull(true); clearTimeout(timer.current);
    timer.current=window.setTimeout(()=>pull(false),300);
  };
  return (
    <div style={{ position: 'fixed', right: 28, top: 66, zIndex: 300, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

      {/* Fixed ceiling mount */}
      <div ref={mountRef} style={{ position: 'relative', zIndex: 2 }}>
        <div style={{
          width: 22, height: 8,
          background: 'linear-gradient(to bottom, #8a8a8a, #5e5e5e)',
          borderRadius: '3px 3px 0 0',
          boxShadow: '0 1px 5px rgba(0,0,0,0.4)',
        }} />
        <div style={{ position: 'absolute', top: 2, left: 4, width: 3, height: 3, borderRadius: '50%', background: '#333' }} />
        <div style={{ position: 'absolute', top: 2, right: 4, width: 3, height: 3, borderRadius: '50%', background: '#333' }} />
        {/* small nub that overlaps the SVG top */}
        <div style={{ width: 6, height: 6, background: '#5e5e5e', borderRadius: '0 0 3px 3px', margin: '0 auto' }} />
      </div>

      <button type="button" aria-label="Toggle dark mode" aria-pressed={theme.isDark} title="Toggle dark mode" onClick={handleClick}
        style={{transformOrigin:'top center', transform:`rotate(${angle}deg)`, transition:'transform .32s ease-out', marginTop:-3}}>
        <Bulb cordLen={pulled?CORD_PULLED:CORD_REST}/>
      </button>
    </div>
  );
}
export function PixelToggle() {
  const {theme,toggle}=useTheme();
  return <button type="button" aria-label="Toggle dark mode" aria-pressed={theme.isDark} onClick={toggle}><Bulb cordLen={0}/></button>;
}
function Bulb({cordLen}:{cordLen:number}) {
  const isOn=useTheme().theme.isDark;
  const CX=19, svgH=cordLen+42;
  return (
        <svg
          width={38}
          height={svgH} aria-hidden="true"
          viewBox={`0 0 38 ${svgH}`}
          style={{ display: 'block', overflow: 'visible', filter: isOn ? 'drop-shadow(0 0 9px #ffd60099)' : undefined }}
        >
          {/* ── Pixel cord ── alternating dark/medium segments */}
          {Array.from({ length: Math.ceil(cordLen / 4) }).map((_, i) => (
            <rect key={i} x={CX - 2} y={i * 4} width={4}
              height={Math.min(4, cordLen - i * 4)}
              fill={i % 2 === 0 ? '#6e6e6e' : '#4a4a4a'} />
          ))}

          {/* ── Striped metal socket ── black outline + 6 alternating stripe rows */}
          {/* Top border */}
          <rect x={13} y={cordLen + 0} width={12} height={2} fill="#222" />
          {/* 6 stripe rows */}
          {[0, 1, 2, 3, 4, 5].map(si => (
            <g key={`s${si}`}>
              <rect x={13} y={cordLen + 2 + si * 2} width={2} height={2} fill="#222" />
              <rect x={15} y={cordLen + 2 + si * 2} width={8} height={2}
                fill={si % 2 === 0 ? '#AAAAAA' : '#777777'} />
              <rect x={23} y={cordLen + 2 + si * 2} width={2} height={2} fill="#222" />
            </g>
          ))}
          {/* Bottom border / glass junction */}
          <rect x={12} y={cordLen + 14} width={14} height={2} fill="#222" />

          {/* ── Glass globe ── black outline → orange rim → yellow fill */}
          {([
            [12, 14], [11, 16], [10, 18], [10, 18], [10, 18],
            [11, 16], [12, 14], [13, 12], [14, 10],
            [15,  8], [16,  6], [17,  4],
          ] as Array<[number, number]>).map(([ox, ow], i) => {
            const gy = cordLen + 16 + i * 2;
            return (
              <g key={`gl${i}`}>
                {/* Black outline */}
                <rect x={ox} y={gy} width={ow} height={2} fill="#222" />
                {/* Orange rim (inset 2 px each side) */}
                {ow > 4 && (
                  <rect x={ox + 2} y={gy} width={ow - 4} height={2}
                    fill={isOn ? '#FF8C00' : '#848484'}
                    style={{ transition: 'fill 0.35s' }} />
                )}
                {/* Yellow fill (inset 2 px more) */}
                {ow > 8 && (
                  <rect x={ox + 4} y={gy} width={ow - 8} height={2}
                    fill={isOn ? '#FFD600' : '#C0C0C0'}
                    style={{ transition: 'fill 0.35s' }} />
                )}
              </g>
            );
          })}

          {/* ── White glass highlight (top-left corner) ── */}
          <rect x={13} y={cordLen + 18} width={4} height={2}
            fill="#FFFFFF" opacity={isOn ? 0.75 : 0.5} />
          <rect x={13} y={cordLen + 20} width={2} height={2}
            fill="#FFFFFF" opacity={isOn ? 0.5 : 0.3} />

          {/* ── Pixel filament (arch shape: top bar + two legs + stem) ── */}
          {/* Top bar of arch */}
          <rect x={16} y={cordLen + 24} width={6} height={2}
            fill={isOn ? '#FFF9C4' : '#888'} style={{ transition: 'fill 0.35s' }} />
          {/* Left leg */}
          <rect x={16} y={cordLen + 26} width={2} height={2}
            fill={isOn ? '#FFF9C4' : '#777'} style={{ transition: 'fill 0.35s' }} />
          {/* Right leg */}
          <rect x={20} y={cordLen + 26} width={2} height={2}
            fill={isOn ? '#FFF9C4' : '#777'} style={{ transition: 'fill 0.35s' }} />
          {/* Stem */}
          <rect x={18} y={cordLen + 28} width={2} height={2}
            fill={isOn ? '#FFF9C4' : '#777'} style={{ transition: 'fill 0.35s' }} />
        </svg>
  );
}
