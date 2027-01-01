import { ArrowUpRight, CirclePlay } from 'lucide-react';

const repo = '';
const studyMateUrl = 'https://studymatee.tech/';
const videoId = '47_aPGzQ9Hg';
export const experiments = [
  { title: 'Systems / C++', text: 'Pathfinding on a tiny grid', url: '' },
  { title: 'UI & Motion', text: 'From Figma frames to Framer springs', url: '' },
  { title: 'Weekend Mini-Tool', text: 'A pocket color palette generator', url: '' },
];

export function WorkSection() {
  return <section id="work" className="chapter" style={{scrollMarginTop:72}}>
    <h2>Things I’ve <em>built.</em></h2>
    <article className="paper study">
      <div>
        <h3><img src="/logostudymate.png" width="44" alt=""/><a href={studyMateUrl} target="_blank" rel="noreferrer">StudyMate</a></h3>
        <p>A platform where students connect, support each other, and achieve their goals through real-time interactive studying.</p>
        <div className="row study-actions">
          <a className="press primary" href={studyMateUrl} target="_blank" rel="noreferrer">Try it yourself <ArrowUpRight size={16}/></a>
          <a className="press" href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noreferrer"><CirclePlay size={16}/> Watch Video</a>
        </div>
        <details>
          <summary>How I built it</summary>
          <p>My friends and I entered HackAIthon determined to see how far we could go. As we wrapped up a team meeting, an idea came to us: what if we made it easier for students to find someone to study with?</p>
          <p>Your study buddy could be in your class or studying a completely different subject in another city. We started dreaming up AI features, study streaks and a leaderboard to keep people motivated. That’s when we started building StudyMate.</p>
          {repo && <a href={repo}>GitHub Repo ↗</a>}
        </details>
      </div>
      <iframe loading="lazy" title="StudyMate Introduction Video" src={`https://www.youtube.com/embed/${videoId}`} allowFullScreen/>
    </article>
    <h3 id="experiments">Experiments</h3>
    <ol className="experiments">
      {experiments.map(({title,text,url},i) => <li key={title}>
        <small>0{i+1}</small><strong>{title}</strong><span>{text}</span>
        {url && <a href={url} aria-label={`Explore ${title}`}>Explore ↗</a>}
      </li>)}
    </ol>
  </section>;
}
