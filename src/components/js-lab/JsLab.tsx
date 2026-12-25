import ui from "./demos.module.scss";
import styles from "../css-lab/lab.module.scss";
import { Catalog, Calendar, Cleanup, Orders, Cart, Chapters } from "./Demos";

const features = [
  {
    id: "iterator-helpers",
    name: "Iterator Helpers",
    short: "Stop after three matches",
    time: 119,
    Demo: Catalog,
    prompt:
      "You need three products for your homepage. How many of the 1,000 products does each approach check? Change the limit and compare.",
    use: "Filter a large collection when you only need the first few matches.",
    tip: "If the matches are at the end, both approaches may check the entire catalog. The counters measure work, not speed.",
    path: "M4 8h24v20H4zM10 12V8a6 6 0 0 1 12 0v4",
    mdn: "Global_Objects/Iterator",
  },
  {
    id: "temporal",
    name: "Temporal",
    short: "Keep Christmas on the 25th",
    time: 435,
    Demo: Calendar,
    prompt:
      "Pick December 25 in Los Angeles. Compare Date with Temporal.PlainDate, then change the time zone. Which result stays put?",
    use: "Use PlainDate for birthdays, holidays and other dates that have no time of day.",
    tip: "A date-only ISO string becomes midnight UTC with Date. In Los Angeles that instant falls on the previous day.",
    path: "M4 7h24v21H4zM4 14h24M10 4v6m12-6v6M10 20h4m4 0h4",
    mdn: "Global_Objects/Temporal/PlainDate",
  },
  {
    id: "using",
    name: "Explicit Resource Management",
    short: "Clean up a failed save with using",
    time: 774,
    Demo: Cleanup,
    prompt:
      "Try a failed profile save with no cleanup on error. Watch the timer, then reset and try again with finally or using. No information leaves this page.",
    use: "Tie the lifetime of a timer, connection or subscription to the block that uses it.",
    tip: "The resource defines its cleanup in Symbol.dispose. Leaving the scope calls it even when a request throws.",
    path: "M16 7a11 11 0 1 0 1 0M12 3h8m-4 4V3m0 10v6l5 2",
    mdn: "Statements/using",
  },
  {
    id: "json-parse",
    name: "JSON.parse()",
    short: "Recover the missing digit",
    time: 1094,
    Demo: Orders,
    prompt:
      "Look at the last digit of the order ID. Parse it three ways, then compare two different orders. Can JavaScript tell them apart?",
    use: "Recover the original numeric token in a reviver when the API sends very large integers.",
    tip: "Converting a rounded value to BigInt can't restore a lost digit. If you control the API, send identifiers as strings.",
    path: "M12 4H9v9l-5 3 5 3v9h3M20 4h3v9l5 3-5 3v9h-3",
    mdn: "Global_Objects/JSON/parse",
  },
  {
    id: "get-or-insert",
    name: "Map.getOrInsert()",
    short: "Group groceries by category",
    time: 1492,
    Demo: Cart,
    prompt:
      "Add an apple, a banana and grapes. Compare the two methods that call createCategory. How many times does the function run?",
    use: "Group items under a key without writing a separate check for a missing entry.",
    tip: "Passing createCategory() evaluates it every time. Passing the function to getOrInsertComputed calls it only for a missing key.",
    path: "M2 5h5l4 16h14l4-11H9M14 27a1 1 0 1 0 0 .1M24 27a1 1 0 1 0 0 .1",
    mdn: "Global_Objects/Map/getOrInsert",
  },
  {
    id: "iterator-zip",
    name: "Iterator.zip()",
    short: "Pair chapters with timestamps",
    time: 1831,
    Demo: Chapters,
    prompt:
      "Step through the chapters one pair at a time. Then remove the last timestamp and run all three modes to see what happens to chapter six.",
    use: "Pair values from multiple iterables in the order they arrive.",
    tip: "Shortest stops at the first exhausted input. Longest pads missing values. Strict throws when the lengths differ.",
    path: "M4 7h6m12 0h6M4 16h6m12 0h6M4 25h6m12 0h6M14 7h4m-4 9h4m-4 9h4",
    mdn: "Global_Objects/Iterator/zip",
  },
];

export default function JsLab({ title, video }: { title: string; video?: string }) {
  return (
    <div className={styles.lab + " " + ui.page} id="js-top">
      <header className={styles.hero}>
        <div className="container">
          <a href="/tutorials">← All tutorials</a>
          <h1>{title}</h1>
          <p className={styles.tag}>
            JavaScript can do <em>THAT?!</em>
          </p>
          <p>
            Six JavaScript demos from the 2026 survey. Try each example and copy the code as you go.
          </p>
          <div className={styles.actions}>
            <a href="#demos">Explore demos ↓</a>
            {video && <a href={video}>Watch on YouTube</a>}
            <a href="https://2026.stateofjs.com/en-US/features/">View the survey ↗</a>
          </div>
        </div>
      </header>
      <div className="container">
        <nav id="demos" aria-label="Jump to a demo">
          <h2>Jump to a demo</h2>
          <ol className={styles.cards}>
            {features.map(({ id, name, short, path }, i) => (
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
                    <path d={path} />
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
              <f.Demo />
              <div className={styles.notes}>
                <p>
                  <strong>When to use it</strong>
                  {f.use}
                </p>
                <p>
                  <strong>What to notice</strong>
                  {f.tip}
                </p>
              </div>
              <div className={styles.links}>
                <a
                  href={
                    "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/" + f.mdn
                  }
                >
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
        <a href="#js-top">Back to top ↑</a>
      </div>
    </div>
  );
}
