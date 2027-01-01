const repo = '', demo = '';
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
        <h3><img src="/logostudymate.png" width="44" alt=""/>StudyMate</h3>
        <p>Finding a study partner shouldn’t be harder than studying.</p>
        <details>
          <summary>How I built it</summary>
          <small>Shipped: Auth & profiles, partner matching, study rooms.</small>
          <p>I wanted a study buddy at PTIT without another round of “anyone free tonight?” in the group chat. I designed the screens in Figma, built them in React and wrote the matching logic in Node.js. Supabase handles accounts and profiles.</p>
          <p>A match didn’t always turn into a session. Giving partners a shared study room helped them get started. Next up: keeping a Pomodoro timer in sync when someone joins halfway through.</p>
          <div className="row">{repo && <a href={repo}>GitHub Repo ↗</a>}{demo && <a href={demo}>Live Demo ↗</a>}</div>
        </details>
      </div>
      <iframe loading="lazy" title="StudyMate Introduction Video" src="https://www.youtube.com/embed/47_aPGzQ9Hg" allowFullScreen/>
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
