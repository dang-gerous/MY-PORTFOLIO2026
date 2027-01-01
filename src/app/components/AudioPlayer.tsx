import { useRef, useState } from 'react';
import { ChevronDown, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { PLAYLIST } from '../content';

function time(s: number) {
  return Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '--:--';
}

export function AudioPlayer({ index, select }: { index: number; select: (index: number) => void }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(NaN);
  const [failed, setFailed] = useState(false);
  const track = PLAYLIST[index];
  const play = () => ref.current?.play().catch(error => { if (error.name !== 'AbortError') setFailed(true); });
  const advance = useRef(false);
  const change = (by: number) => {
    const next = (index + by + PLAYLIST.length) % PLAYLIST.length;
    advance.current = true;
    select(next);
    setElapsed(0); setDuration(NaN); setFailed(false);
  };
  return <aside className={open ? "music paper" : "music"} aria-label="My playlist">
    <audio ref={ref} src={track.src} preload="metadata" muted={muted}
      onLoadStart={() => { if (advance.current) { advance.current = false; play(); } }}
      onPlaying={() => { setPlaying(true); setFailed(false); }} onPause={() => setPlaying(false)}
      onTimeUpdate={e => setElapsed(e.currentTarget.currentTime)} onDurationChange={e => setDuration(e.currentTarget.duration)}
      onEnded={() => { if (PLAYLIST.length > 1) change(1); else setElapsed(0); }} onError={() => setFailed(true)}/>
    {!open && <button className="vinyl" aria-label="Open music player" title="My playlist" aria-expanded={false} onClick={() => setOpen(true)}><span/></button>}
    {open && <><div className="player-details">
      <strong>{track.title}</strong><small>{track.artist}</small>
      <input type="range" aria-label="Seek" min={0} max={duration || 1} step="0.1" value={elapsed} onChange={e => { if (ref.current) ref.current.currentTime = Number(e.target.value); }}/>
      <div className="row"><small>{time(elapsed)} / {time(duration)}</small>
        {PLAYLIST.length > 1 && <><button aria-label="Previous track" onClick={() => change(-1)}><SkipBack size={16}/></button><button aria-label="Next track" onClick={() => change(1)}><SkipForward size={16}/></button></>}
        <button aria-label={muted ? 'Unmute' : 'Mute'} onClick={() => setMuted(!muted)}>{muted ? <VolumeX size={17}/> : <Volume2 size={17}/>}</button>
      </div>
    </div>
    <div className="player-base"><button aria-label={playing ? 'Pause music' : 'Play music'} className="disc" style={{ background: `conic-gradient(var(--red) ${(elapsed / duration || 0) * 360}deg, var(--line) 0)` }} onClick={() => playing ? ref.current?.pause() : play()}>
      {playing ? <Pause size={16} fill="currentColor"/> : <Play size={16} fill="currentColor"/>}
    </button><button aria-label="Collapse music player" aria-expanded={open} onClick={() => setOpen(!open)}><span>{playing ? 'Now playing' : 'My Playlist'}<small>{failed ? 'Unable to play' : playing ? track.title : 'Tap to play'}</small></span><ChevronDown size={16}/></button></div></>}
  </aside>;
}
