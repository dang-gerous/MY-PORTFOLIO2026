import { Code2, PenTool, PocketKnife, Orbit } from 'lucide-react';

const repo = '', demo = '';
export const experiments = [
  { title: 'Systems / C++ Experiment', text: 'Pathfinding on a tiny grid', icon: Code2, url: '' },
  { title: 'Figma UI & Motion Explorations', text: 'From Figma frames to Framer springs', icon: PenTool, url: '' },
  { title: 'Weekend Mini-Tool', text: 'A pocket color palette generator', icon: PocketKnife, url: '' },
];
function LinkSlot({url,label}: {url:string;label:string}) {
  return url ? <a className="press" href={url}>{label} ↗</a> : <button disabled className="press">{label} · soon</button>;
}
export interface Vectors { vectors:boolean; toggle:()=>void }
export function MathToggle({vectors,toggle}:Vectors) {
  return <button className="press" aria-pressed={vectors} onClick={toggle}>Show Vector Math · {vectors?'On':'Off'}</button>;
}
export function WorkSection(props:Vectors) {
  return <section id="work" className="chapter" style={{scrollMarginTop:72}}>
    <div className="kicker">Projects & builds</div><h2>Maker’s <em>Workshop</em></h2>
    <article className="paper study"><div><h3><img src="/logostudymate.png" width="44" alt="StudyMate logo"/>StudyMate</h3>
      <p>Finding a study partner shouldn’t take longer than doing the homework.</p>
      <div className="interests">{['React','Node.js','JavaScript','Figma','Supabase'].map(t=><span key={t}>{t}</span>)}</div>
      <div className="interests shipped">{['✓ Auth & Profiles','✓ Partner Match','✓ Study Rooms','→ Shared Pomodoro'].map(t=><span key={t}>{t}</span>)}</div>
      <div className="row"><LinkSlot url={repo} label="GitHub Repo"/><LinkSlot url={demo} label="Live Demo"/></div></div>
      <iframe loading="lazy" title="StudyMate Introduction Video" src="https://www.youtube.com/embed/47_aPGzQ9Hg" allowFullScreen/>
      <details><summary>How I Built It</summary><p>I wanted a study buddy at PTIT without another round of “anyone free tonight?” in the group chat. I built the screens in React, put the matching logic in Node.js and used Supabase for accounts and profiles.</p><p>The tricky bit was turning a match into an actual study session. Instead of leaving two people staring at profiles, I gave them a shared room. Next up: keeping a shared Pomodoro clock in sync when someone joins halfway through.</p></details>
    </article>
    <article className="paper" id="lab"><h3><Orbit/>Circular Pong & Tactile UI Lab</h3><p>No physics library. Just polar collision math at 60fps, a little tangential spin from a moving paddle, and pointer-capture cards that spring back under your thumb. Try the photo stack, then turn on the vectors below.</p><div className="row"><a className="press primary" href="#game">Jump & Play ↓</a><MathToggle {...props}/></div></article>
    <h3 id="experiments">Playground & Experiments</h3><div className="tiles">{experiments.map(({icon:Icon,title,text,url})=><article className="paper" key={title}><Icon/><h4>{title}</h4><p>{text}</p><LinkSlot label="Explore" url={url}/></article>)}</div>
  </section>;
}
