import Image from "next/image";
// Browser artwork from github.com/alrra/browser-logos, shared with the video.
import Chrome from "./chrome.png";
import Edge from "./edge.png";
import Firefox from "./firefox.png";
import Safari from "./safari.png";
import { features } from "./features";
import Demo from "./Demo";
import styles from "./lab.module.scss";

const icons = [
  <path key="card" d="M3 6h26v20H3zM13 6v20m4-14h8m-8 5h6" />,
  <path key="grid" d="M4 4h9v9H4zM19 4h9v9h-9zM4 19h9v9H4zM19 19h9v9h-9z" />,
  <path key="check" d="M4 5h24v22H4zM9 16l5 5 10-11" />,
  <g key="color">
    <circle cx="16" cy="16" r="12" />
    <path fill="currentColor" d="M16 4a12 12 0 0 0 0 24z" />
  </g>,
  <path key="size" d="M4 3h24M4 29h24M16 7v18m-5-13 5-5 5 5m-10 8 5 5 5-5" />,
  <path key="anchor" d="M3 4h26v15h-9l-4 4-4-4H3zM9 28h14M10 11h12" />,
];

export default function CssLab({ title, video }: { title: string; video?: string }) {
  return (
    <div className={styles.lab} id="css-top">
      <header className={styles.hero}>
        <div className="container">
          <a href="/tutorials">← All tutorials</a>
          <h1>{title}</h1>
          <p className={styles.tag}>
            CSS can do <em>THAT?!</em>
          </p>
          <p>Six modern CSS features. Six interactive demos. Try them yourself.</p>
          <div className={styles.actions}>
            <a href="#demos">Explore demos ↓</a>
            {video && <a href={video}>Watch on YouTube</a>}
            <a href="https://2026.stateofcss.com/en-US/features/">View the survey ↗</a>
          </div>
        </div>
      </header>
      <div className="container">
        <nav id="demos" aria-label="Jump to a demo">
          <h2>Jump to a demo</h2>
          <ol className={styles.cards}>
            {features.map(({ id, name, short }, i) => (
              <li key={id}>
                <a href={"#" + id}>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 32 32"
                    width="32"
                    height="32"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  >
                    {icons[i]}
                  </svg>
                  <span aria-hidden="true">0{i + 1} ↘</span>
                  <strong>{name}</strong>
                  {short}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        {features.map((f, i) => {
          const url = video ? new URL(video) : null;
          url?.searchParams.set("t", f.time + "s");
          return (
            <section
              key={f.id}
              id={f.id}
              aria-labelledby={f.id + "-title"}
              className={styles.lesson}
            >
              <div className={styles.number}>Demo 0{i + 1} / 06</div>
              <h2 id={f.id + "-title"}>
                <a href={"#" + f.id}>{f.name}</a>
              </h2>
              <p>{f.prompt}</p>
              <Demo feature={f} />
              <details className={styles.compat}>
                <summary>Desktop browser support</summary>
                <ul>
                  {Object.entries({ Chrome, Edge, Firefox, Safari }).map(([name, icon], idx) => (
                    <li key={name}>
                      <Image src={icon} alt="" width={24} height={24} />
                      {name} {f.browsers[idx]}
                    </li>
                  ))}
                </ul>
                <p>
                  Desktop versions for this example as of December 2026. Limited support means the
                  demo may use its fallback.
                </p>
              </details>
              <div className={styles.notes}>
                <p>
                  <strong>When to use it</strong>
                  {f.use}
                </p>
                <p>
                  <strong>Accessibility tip</strong>
                  {f.tip}
                </p>
              </div>
              <div className={styles.links}>
                <a href={"https://developer.mozilla.org/en-US/docs/Web/CSS/" + f.mdn}>
                  Learn about {f.name} on MDN ↗
                </a>
                {url && (
                  <a href={url.href}>
                    Watch chapter ({Math.floor(f.time / 60)}:{String(f.time % 60).padStart(2, "0")})
                  </a>
                )}
                <a href="#demos">Back to demos ↑</a>
              </div>
            </section>
          );
        })}
        <a href="#css-top">Back to top ↑</a>
      </div>
    </div>
  );
}
