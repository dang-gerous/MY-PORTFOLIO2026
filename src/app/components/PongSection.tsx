import { useEffect, useRef, useState, useCallback } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useIsMobile } from '../hooks/useIsMobile';
import { CopyEmail } from './ContactSection';
const CANVAS_SIZE = 480;
const CX = CANVAS_SIZE / 2;
const CY = CANVAS_SIZE / 2;
const R = 218;
const PADDLE_SPAN = 0.38;
const PADDLE_SPEED = 0.048;
const WIN_SCORE = 3;
function normaliseAngle(a: number) {
  return (a % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
}
function angleDiff(a: number, b: number) {
  return ((b - a) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
}
const TOP_START = normaliseAngle(-Math.PI / 2);
const BOTTOM_START = Math.PI / 2;
type Key = 'a' | 'd' | 'ArrowLeft' | 'ArrowRight';
const released = {
  a: false,
  d: false,
  ArrowLeft: false,
  ArrowRight: false
};
const keys: Key[] = ['a', 'd', 'ArrowLeft', 'ArrowRight'];
function streak() {
  try {
    return Number(localStorage.getItem('pong-best')) || 0;
  } catch {
    return 0;
  }
}
export function PongSection({ onActive }: { onActive: (active: boolean) => void }) {
  const [expanded, setExpanded] = useState(false);
  const [vectors, setVectors] = useState(false);
  const {
    theme
  } = useTheme();
  const isMobile = useIsMobile();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pressed, setPressed] = useState(released);
  const [solo, setSolo] = useState(true);
  const [hard, setHard] = useState(false);
  const [visible, setVisible] = useState(false);
  const [best, setBest] = useState(streak);
  const wins = useRef(0);
  const [phase, setPhase] = useState<'waiting' | 'playing' | 'scored' | 'gameover'>('waiting');
  const running = phase === 'playing' || phase === 'scored';
  const TOP_PLAYER_COLOR = theme.text,
    BOT_PLAYER_COLOR = theme.accent;
  const names = solo ? ['DangBot', 'You'] : ['Player 1', 'Player 2'];
  const game = useRef({
    state: phase,
    reaction: 0,
    target: TOP_START,
    normal: null as null | {
      x: number;
      y: number;
      nx: number;
      ny: number;
      life: number;
    },
    ball: {
      x: CX,
      y: CY,
      r: 9,
      vx: 0,
      vy: 0,
      speed: 4.5
    },
    paddles: {
      top: {
        angle: TOP_START,
        span: PADDLE_SPAN,
        score: 0,
        left: false,
        right: false
      },
      bottom: {
        angle: BOTTOM_START,
        span: PADDLE_SPAN,
        score: 0,
        left: false,
        right: false
      }
    },
    scoredSide: null as 'top' | 'bottom' | null
  }).current;
  const {
    top,
    bottom
  } = game.paddles;
  const startRound = useCallback(() => {
    top.angle = TOP_START;
    bottom.angle = BOTTOM_START;
    game.reaction = 0;
    game.target = TOP_START;
    game.normal = null;
    const angle = (game.scoredSide === 'bottom' ? TOP_START : BOTTOM_START) + (Math.random() - .5) * Math.PI * .55;
    Object.assign(game.ball, {
      x: CX,
      y: CY,
      vx: 4.5 * Math.cos(angle),
      vy: 4.5 * Math.sin(angle)
    });
    game.state = 'playing';
    setPhase('playing');
  }, [game, top, bottom]);
  function reset(start: boolean) {
    top.score = bottom.score = 0;
    game.scoredSide = null;
    if (start) startRound();else {
      game.state = 'waiting';
      setPhase('waiting');
    }
  }
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= .3), {
      threshold: [0, .3]
    });
    observer.observe(canvasRef.current!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => onActive(running && visible), [running, visible, onActive]);
  useEffect(() => {
    if (phase !== 'scored' || !visible) return;
    const timer = setTimeout(startRound, 1100);
    return () => clearTimeout(timer);
  }, [phase, visible, startRound]);
  const control = useCallback((key: Key, down: boolean) => {
    if (game.state !== 'playing' || solo && key.length === 1) return;
    const paddle = key.length === 1 ? top : bottom;
    paddle[key === 'a' || key === 'ArrowLeft' ? 'left' : 'right'] = down;
    setPressed(prev => ({
      ...prev,
      [key]: down
    }));
  }, [game, solo, top, bottom]);
  useEffect(() => {
    if (phase !== 'playing' || !visible) return;
    const release = () => {
      top.left = top.right = bottom.left = bottom.right = false;
      setPressed(released);
    };
    const handle = (e: KeyboardEvent) => {
      if (game.state !== 'playing' || e.defaultPrevented || document.activeElement?.closest('input,textarea,[contenteditable],select,#timeline')) return;
      const key = (e.key.length === 1 ? e.key.toLowerCase() : e.key) as Key;
      if (!keys.includes(key) || solo && key.length === 1) return;
      if (e.type === 'keydown') {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        e.preventDefault();
        if (e.repeat) return;
      }
      control(key, e.type === 'keydown');
    };
    document.addEventListener('keydown', handle);
    document.addEventListener('keyup', handle);
    window.addEventListener('blur', release);
    document.addEventListener('focusin', release);
    return () => {
      release();
      document.removeEventListener('keydown', handle);
      document.removeEventListener('keyup', handle);
      window.removeEventListener('blur', release);
      document.removeEventListener('focusin', release);
    };
  }, [game, phase, visible, solo, control, top, bottom]);
  useEffect(() => {
    const ctx = canvasRef.current!.getContext('2d')!;
    const g = game;
    function update() {
      if (g.normal && --g.normal.life <= 0) g.normal = null;
      if (solo) {
        if (--g.reaction <= 0) {
          g.reaction = hard ? 7 : 15;
          const lead = hard ? 14 : 3;
          const x = g.ball.x - CX + lead * g.ball.vx,
            y = g.ball.y - CY + lead * g.ball.vy;
          g.target = y < 0 ? Math.atan2(y, x) : TOP_START;
        }
        const diff = angleDiff(top.angle, g.target);
        top.left = diff < -.04;
        top.right = diff > .04;
        top.angle += Math.sign(diff) * Math.min(Math.abs(diff), hard ? .048 : .031);
      } else {
        if (top.left) top.angle -= PADDLE_SPEED;
        if (top.right) top.angle += PADDLE_SPEED;
      }
      // Player 2 is at the bottom: ← moves toward screen-left (angle increases toward π)
      //                             → moves toward screen-right (angle decreases toward 0)
      if (g.paddles.bottom.left) g.paddles.bottom.angle += PADDLE_SPEED;
      if (g.paddles.bottom.right) g.paddles.bottom.angle -= PADDLE_SPEED;
      g.paddles.top.angle = normaliseAngle(g.paddles.top.angle);
      g.paddles.bottom.angle = normaliseAngle(g.paddles.bottom.angle);
      const halfLimit = Math.PI * 0.85;
      const td = angleDiff(TOP_START, g.paddles.top.angle);
      if (Math.abs(td) > halfLimit) g.paddles.top.angle = normaliseAngle(TOP_START + Math.sign(td) * halfLimit);
      const bd = angleDiff(BOTTOM_START, g.paddles.bottom.angle);
      if (Math.abs(bd) > halfLimit) g.paddles.bottom.angle = normaliseAngle(BOTTOM_START + Math.sign(bd) * halfLimit);
      g.ball.x += g.ball.vx;
      g.ball.y += g.ball.vy;
      const dx = g.ball.x - CX,
        dy = g.ball.y - CY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist + g.ball.r >= R) {
        const ballAngle = normaliseAngle(Math.atan2(dy, dx));
        let hit = false;
        for (const p of Object.values(g.paddles)) {
          if (Math.abs(angleDiff(p.angle, ballAngle)) < p.span) {
            const nx = dx / dist,
              ny = dy / dist;
            const dot = g.ball.vx * nx + g.ball.vy * ny;
            g.ball.vx -= 2 * dot * nx;
            g.ball.vy -= 2 * dot * ny;
            const overlap = dist + g.ball.r - R;
            g.ball.x -= nx * overlap;
            g.ball.y -= ny * overlap;
            const spd = Math.sqrt(g.ball.vx ** 2 + g.ball.vy ** 2);
            if (spd < 13) {
              g.ball.vx *= 1.045;
              g.ball.vy *= 1.045;
            }
            if (p.left || p.right) {
              const spin = (p.left ? -0.9 : 0.9) * (p === top ? 1 : -1);
              g.ball.vx += -ny * spin;
              g.ball.vy += nx * spin;
            }
            g.normal = {
              x: g.ball.x,
              y: g.ball.y,
              nx,
              ny,
              life: 26
            };
            hit = true;
            break;
          }
        }
        if (!hit && dist + g.ball.r >= R + 4) {
          const exitedTop = ballAngle > Math.PI;
          if (exitedTop) {
            g.paddles.bottom.score++;
            g.scoredSide = 'bottom';
          } else {
            g.paddles.top.score++;
            g.scoredSide = 'top';
          }
          if (top.score >= WIN_SCORE || bottom.score >= WIN_SCORE) {
            if (solo) {
              wins.current = bottom.score === WIN_SCORE ? wins.current + 1 : 0;
              if (wins.current > best) {
                setBest(wins.current);
                try {
                  localStorage.setItem('pong-best', String(wins.current));
                } catch {/* Session only */}
              }
            }
            g.state = 'gameover';
          } else g.state = 'scored';
          setPhase(g.state);
        }
      }
    }
    function arrow(x: number, y: number, dx: number, dy: number, color: string) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.atan2(dy, dx));
      const len = Math.hypot(dx, dy);
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(len, 0);
      ctx.lineTo(len - 9, -6);
      ctx.moveTo(len, 0);
      ctx.lineTo(len - 9, 6);
      ctx.stroke();
      ctx.restore();
    }
    function draw() {
      ctx.fillStyle = theme.isDark ? '#181424' : theme.bg;
      ctx.fillRect(0, 0, 480, 480);
      ctx.strokeStyle = theme.isDark ? '#ffffff44' : '#13101c33';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(CX - R, CY);
      ctx.lineTo(CX + R, CY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      [top, bottom].forEach((p, i) => {
        ctx.strokeStyle = ctx.fillStyle = i ? BOT_PLAYER_COLOR : TOP_PLAYER_COLOR;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(CX, CY, R, i ? 0 : Math.PI, i ? Math.PI : 2 * Math.PI);
        ctx.stroke();
        ctx.lineWidth = 15;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(CX, CY, R, p.angle - p.span, p.angle + p.span);
        ctx.stroke();
        ctx.font = 'bold 44px monospace';
        ctx.fillText(String(p.score), CX, i ? 330 : 150);
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText(names[i], CX, i ? 370 : 110);
      });
      if (g.state === 'playing') {
        const {
          x,
          y,
          vx,
          vy,
          r
        } = g.ball;
        ctx.fillStyle = theme.text;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        if (vectors) {
          arrow(x, y, vx * 9, vy * 9, theme.isDark ? '#22d3ee' : '#006581');
          const n = g.normal;
          if (n) arrow(n.x, n.y, -n.nx * 90, -n.ny * 90, theme.isDark ? '#ffc857' : '#854d0e');
        }
      } else if (g.state === 'scored') {
        ctx.fillStyle = theme.text;
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText(names[g.scoredSide === 'top' ? 0 : 1] + ' +1', CX, CY);
      }
    }
    draw();
    if (!visible || phase !== 'playing') return;
    let id = 0,
      last = performance.now(),
      lag = 0;
    // Fixed simulation step: a 120Hz display should not double the game speed.
    function frame(now: number) {
      lag += Math.min(64, now - last);
      last = now;
      while (lag >= 1000 / 60 && g.state === 'playing') {
        update();
        lag -= 1000 / 60;
      }
      draw();
      if (g.state === 'playing') id = requestAnimationFrame(frame);
    }
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [game, top, bottom, theme, phase, vectors, visible, solo, hard, best]);
  const won = bottom.score === WIN_SCORE;
  const touchKeys = useRef(new Map<number, Key>());
  function touch(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!running || e.pointerType === 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const key = keys[(solo || e.clientY > rect.top + rect.height / 2 ? 2 : 0) + (e.clientX > rect.left + rect.width / 2 ? 1 : 0)];
    const old = touchKeys.current.get(e.pointerId);
    if (old === key) return;
    if (old) control(old, false);
    touchKeys.current.set(e.pointerId, key);
    control(key, true);
  }
  return <section id="game" className="chapter" style={{
    scrollMarginTop: 72
  }}>
    <div className="game-intro">
      <div>
        <div className="kicker">Playground</div>
        <h2>Circular <em>Pong.</em></h2>
        <p>Take on DangBot or a friend. First to three wins.</p>
        <button className="press primary" aria-expanded={expanded} aria-controls="pong-controls" onClick={() => {
          if (expanded) reset(false);
          setExpanded(!expanded);
        }}>{expanded ? 'Close game' : 'Play game'}</button>
      </div>
      {!expanded && <svg viewBox="0 0 180 180" aria-hidden="true" fill="none" stroke="currentColor">
        <circle cx="90" cy="90" r="82" strokeWidth="1.5"/>
        <path d="M8 90h164" strokeDasharray="4 5"/>
        <path d="M35 29Q53 12 78 9" strokeWidth="10" strokeLinecap="round"/>
        <path d="M103 171Q130 167 148 148" stroke="var(--red)" strokeWidth="10" strokeLinecap="round"/>
        <circle cx="112" cy="60" r="7" fill="var(--red)" stroke="none"/>
      </svg>}
    </div>
    <div id="pong-controls" className="game-layout" hidden={!expanded}>
      <div className="paper controls">
        <h3>{solo ? '1P vs DangBot' : '2P Local'}</h3>
        <div className="row" role="group" aria-label="Players">
          <button className="press" aria-pressed={solo} onClick={() => {
            if (!solo) {
              reset(false);
              setSolo(true);
            }
          }}>1P vs AI</button>
          <button className="press" aria-pressed={!solo} onClick={() => {
            if (solo) {
              reset(false);
              setSolo(false);
            }
          }}>2P Local</button>
        </div>
        {solo && <div className="row" role="group" aria-label="DangBot difficulty">
          <button className="press" aria-pressed={!hard} onClick={() => setHard(false)}>Chill</button>
          <button className="press" aria-pressed={hard} onClick={() => setHard(true)}>Locked-In</button>
        </div>}
        {solo && <small>Best win streak: {best}</small>}
        {!isMobile && <div className="row keysets">{[['W', 'A', 'S', 'D'], ['↑', '←', '↓', '→']].map((labels, i) => <div key={i} style={{
            color: i ? theme.accent : theme.text
          }}>{names[i]}<div className="keys">{labels.map((label, j) => <kbd key={label} style={{
                opacity: j % 2 === 0 || !i && solo ? .25 : 1
              }} data-active={pressed[keys[i * 2 + (j === 1 ? 0 : 1)]] && j % 2 === 1}>{label}</kbd>)}</div></div>)}</div>}
        <small>{isMobile ? "Hold the left or right side of your arc to move." : solo ? "You’re on the bottom. Move with ← and →." : "A / D on top · ← / → below"}</small>
        <button className="press" aria-pressed={vectors} onClick={() => setVectors(!vectors)}>Show vector math</button>{vectors && <small>Blue: velocity · Gold: inward normal on bounce</small>}
      </div>
      <div className="playfield"><div className="arena">
        <canvas ref={canvasRef} width={CANVAS_SIZE} height={CANVAS_SIZE} aria-label="Circular Pong arena" style={{
            touchAction: running ? 'none' : 'pan-y'
          }} onPointerDown={e => {
            if (running) {
              e.currentTarget.setPointerCapture(e.pointerId);
              touch(e);
            }
          }} onPointerMove={e => {
            if (e.buttons) touch(e);
          }} onLostPointerCapture={e => {
            const key = touchKeys.current.get(e.pointerId);
            if (key) control(key, false);
            touchKeys.current.delete(e.pointerId);
          }} />
        {!running && <div className="overlay">
          {phase === 'gameover' && <strong role="status" style={{
              color: won ? theme.accent : theme.text
            }}>{solo && won ? 'You beat DangBot! Want to build something together?' : `${names[won ? 1 : 0]} wins!`} {top.score} – {bottom.score}</strong>}
          {solo && won && <CopyEmail />}<button className="press primary" onClick={() => reset(true)}>{phase === 'waiting' ? 'Start Game' : 'Play Again'}</button>
        </div>}
      </div>
      {running && <>{isMobile && [0, 1].map(i => solo && !i ? null : <div className="row touch" key={i} style={{
            color: i ? theme.accent : theme.text
          }}>{names[i]}{keys.slice(i * 2, i * 2 + 2).map((key, j) => <button className="press" key={key} aria-label={`${names[i]} ${j ? 'right' : 'left'}`} aria-pressed={pressed[key]} onPointerDown={e => {
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
              control(key, true);
            }} onLostPointerCapture={() => control(key, false)}>{j ? '→' : '←'}</button>)}</div>)}
        <div className="row"><button className="press" onClick={() => reset(true)}>Restart</button><button className="press" onClick={() => reset(false)}>End game</button></div></>}
      </div>
    </div>
    <details><summary>Behind the physics</summary><p>I built the arena without a physics library. At 60 steps a second, I check where the ball meets the circle, reflect its velocity along the normal, then add spin from the moving paddle. Open the game and turn on vector math to see it in action.</p></details>
  </section>;
}
