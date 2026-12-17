"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Feature } from "./features";
import styles from "./lab.module.scss";

function Snippet({ label, code }: { label: string; code: string }) {
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(""), 2500);
    return () => clearTimeout(timer);
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setStatus("Copied!");
    } catch {
      setStatus("Select the code to copy manually.");
    }
  }
  return (
    <div className={styles.snippet}>
      <div>
        <strong>{label}</strong>
        <button onClick={copy} aria-label={"Copy " + label}>
          Copy
        </button>
      </div>
      <span role="status">{status}</span>
      <pre>
        <code>
          {code
            .split(
              /(<!--.*?-->|<\/?[\w-]+|"[^"]*"|\.[a-zA-Z][\w-]*|\b[\w-]+(?=: )|@[\w-]+|#[\da-fA-F]{6}|\d+(?:\.\d+)?(?:rem|px|ms|fr|%))/g
            )
            .map((part, i) =>
              i % 2 ? (
                <span key={i} className={/^["#0-9]/.test(part) ? styles.value : styles.token}>
                  {part}
                </span>
              ) : (
                part
              )
            )}
        </code>
      </pre>
    </div>
  );
}

function Example({
  children,
  html,
  css,
  js,
}: {
  children: ReactNode;
  html: string;
  css: string;
  js?: string;
}) {
  return (
    <>
      <div className={styles.preview}>{children}</div>
      <div className={styles.code}>
        <Snippet label="HTML" code={html} />
        <Snippet label="CSS" code={css} />
      </div>
      {js && (
        <details>
          <summary>JavaScript for the button</summary>
          <Snippet label="JavaScript" code={js} />
        </details>
      )}
    </>
  );
}

const modes = {
  "container-queries": ["Before", "After"],
  "gap-decorations": ["None", "Columns", "Rows", "Both"],
  has: ["Before", "After"],
  "contrast-color": ["Before", "After"],
  "interpolate-size": ["Before", "After"],
  "anchor-positioning": ["Centered", "Below", "Flip"],
};
const fallback = {
  "container-queries": "The card stays stacked.",
  "gap-decorations": "The grid keeps its spacing without the dividers.",
  has: "The checkboxes still work without the filled labels.",
  "contrast-color": "The example keeps white text. Check its ratio before using it.",
  "interpolate-size": "The panel opens and closes instantly.",
  "anchor-positioning": "The browser uses its default popover placement.",
};

export default function Demo({ feature: f }: { feature: Feature }) {
  const [supported, setSupported] = useState<boolean>();
  const [nativePopover, setNativePopover] = useState(true);
  const options = modes[f.id];
  const [mode, setMode] = useState(options.length - 1);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    setSupported(CSS.supports(f.test));
    setNativePopover("showPopover" in HTMLElement.prototype);
  }, [f.test]);
  const noPopover = f.id === "anchor-positioning" && !nativePopover;
  const on = mode > 0;
  return (
    <div className={styles.demo}>
      <div className={styles.tools}>
        <div role="group" aria-label={f.name + " styles"}>
          {options.map((name, i) => (
            <button key={name} aria-pressed={mode === i} onClick={() => setMode(i)}>
              {name}
            </button>
          ))}
        </div>
        <button
          className={styles.reset}
          onClick={() => {
            setMode(options.length - 1);
            setRevision((n) => n + 1);
          }}
        >
          ↺ Reset
        </button>
      </div>
      <p className={styles.support} role="status">
        {supported === undefined
          ? "Checking browser support…"
          : noPopover
            ? "This browser lacks the Popover API. The information is shown inline."
            : supported
              ? "✓ Supported in this browser"
              : "Limited browser support. " + fallback[f.id]}
      </p>
      <div key={revision}>
        {f.id === "container-queries" && <Resize mode={mode} />}
        {f.id === "gap-decorations" && <Resize grid mode={mode} />}
        {f.id === "has" && <Chips on={on} />}
        {f.id === "contrast-color" && <Contrast on={on} />}
        {f.id === "interpolate-size" && <Filters on={on} />}
        {f.id === "anchor-positioning" && (
          <Anchor mode={mode} supported={!!supported} native={!noPopover} />
        )}
      </div>
    </div>
  );
}

const topics = ["Grid", "Flex", "Color", "Type", "Size", "Space"];
function Resize({ grid = false, mode }: { grid?: boolean; mode: number }) {
  const [width, setWidth] = useState(grid ? 430 : 460);
  const stage = useRef<HTMLDivElement>(null);
  const [max, setMax] = useState(600);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setMax(Math.min(600, Math.floor(entry.contentRect.width)))
    );
    observer.observe(stage.current!);
    return () => observer.disconnect();
  }, []);
  const compact = !grid && max < 352;
  const breakpoint = compact ? "13rem" : "22rem";
  const actual = Math.min(width, max);
  const columns = mode === 1 || mode === 3,
    rows = mode >= 2;
  const html = grid
    ? `<div class="grid">
${topics.map((t) => "  <b>" + t + "</b>").join("\n")}
</div>`
    : `<div class="slot">
  <article class="card">
    <b aria-hidden="true">{ }</b>
    <div>
      <strong>CSS Grid</strong>
      <p>Arrange items in rows and columns.</p>
    </div>
  </article>
</div>`;
  const css = grid
    ? `.grid {
  display: grid;
  grid-template-columns:
    repeat(auto-fit, minmax(5.5rem, 1fr));
  gap: 1.5rem;${columns ? "\n  column-rule: 2px solid #2563c4;" : ""}${rows ? "\n  row-rule: 2px solid #2563c4;" : ""}
}`
    : `.card {
  display: grid;
  gap: 1rem;
}` +
      (mode
        ? `

.slot { container-type: inline-size; }

@container (min-width: ${breakpoint}) {
  .card {
    grid-template-columns: ${compact ? "3rem" : "6rem"} 1fr;
  }
}`
        : "");
  return (
    <Example html={html} css={css}>
      <label className={styles.range}>
        {grid ? "Grid" : "Card"} width <span>{actual}px</span>
        <input
          aria-label={grid ? "Grid width" : "Card width"}
          type="range"
          min={Math.min(176, max)}
          max={max}
          value={actual}
          aria-valuetext={actual + " pixels"}
          onChange={(e) => setWidth(e.target.valueAsNumber)}
        />
      </label>
      {!grid && !!mode && (
        <p>
          Breakpoint: {breakpoint}
          {compact && " (scaled down from 22rem for this screen)"}
        </p>
      )}
      <div ref={stage}>
        {grid ? (
          <div
            style={{ width: actual }}
            className={styles.tiles}
            data-columns={columns}
            data-rows={rows}
          >
            {topics.map((t) => (
              <b key={t}>{t}</b>
            ))}
          </div>
        ) : (
          <div
            data-compact={compact}
            className={mode ? styles.slot : styles.fixed}
            style={{ width: actual }}
          >
            <article className={styles.resource}>
              <b aria-hidden="true">{"{ }"}</b>
              <div>
                <strong>CSS Grid</strong>
                <p>Arrange items in rows and columns.</p>
              </div>
            </article>
          </div>
        )}
      </div>
    </Example>
  );
}
function Chips({ on }: { on: boolean }) {
  const labels = ["CSS", "HTML", "JavaScript"];
  const [selected, set] = useState(["CSS"]);
  return (
    <Example
      html={labels
        .map(
          (s) => `<label class="chip">
  <input type="checkbox"${selected.includes(s) ? " checked" : ""}> ${s}
</label>`
        )
        .join("\n")}
      css={
        `.chip {
  border: 1px solid #5a6a8a;
  border-radius: 1rem;
  padding: 0.5rem 1rem;
}` +
        (on
          ? `

.chip:has(input:checked) {
  background: #003cb7;
  border-color: #003cb7;
  color: white;
}`
          : "")
      }
    >
      <fieldset className={styles.chips} data-on={on}>
        <legend>Topics</legend>
        {labels.map((s) => (
          <label key={s}>
            <input
              type="checkbox"
              checked={selected.includes(s)}
              onChange={(e) =>
                set(e.target.checked ? [...selected, s] : selected.filter((v) => s !== v))
              }
            />
            {s}
          </label>
        ))}
      </fieldset>
    </Example>
  );
}
const colors = { Yellow: "#fbbf24", Blue: "#2563c4", Navy: "#0f2346", "Ice blue": "#e4f1ff" };
function luminance(rgb: string) {
  const values = rgb
    .match(/\d+(?:\.\d+)?/g)!
    .slice(0, 3)
    .map((n) => Number(n) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722;
}
function Contrast({ on }: { on: boolean }) {
  const [bg, set] = useState<string>(colors.Yellow);
  const [result, show] = useState("");
  const badge = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const style = getComputedStyle(badge.current!);
    const a = luminance(style.color),
      b = luminance(style.backgroundColor);
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    show(
      ratio.toFixed(2) + ":1 · " + (ratio >= 4.5 ? "Passes" : "Below") + " WCAG AA for normal text"
    );
  }, [bg, on]);
  return (
    <Example
      html={`<span class="badge" style="--bg: ${bg}">
  CSS
</span>`}
      css={`
        .badge {
          background: var(--bg);
          color: white;
          ${on ? "\n  color: contrast-color(var(--bg));" : ""}
        }
      `}
    >
      <div className={styles.palette}>
        {Object.entries(colors).map(([name, color]) => (
          <button key={name} aria-pressed={bg === color} onClick={() => set(color)}>
            {name}
          </button>
        ))}
        <label>
          Custom <input type="color" value={bg} onChange={(e) => set(e.target.value)} />
        </label>
      </div>
      <div className={styles.result}>
        <span
          ref={badge}
          className={styles.badge}
          data-on={on}
          style={{ backgroundColor: bg, "--bg": bg } as React.CSSProperties}
        >
          CSS
        </span>
        <output>{result}</output>
      </div>
    </Example>
  );
}
const filters = [
  "Free courses",
  "Short videos",
  "Written tutorials",
  "Beginner",
  "Advanced",
  "Live events",
  "Workshops",
  "Podcasts",
  "Books",
  "Articles",
  "Cheat sheets",
  "Newsletters",
  "Tools",
  "Examples",
  "Community",
];
function Filters({ on }: { on: boolean }) {
  const [open, toggle] = useState(false);
  const [count, setCount] = useState(3);
  const [reduce, setReduce] = useState(false);
  const [system, setSystem] = useState(false);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setSystem(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const visible = filters.slice(0, count);
  return (
    <Example
      html={`<button aria-controls="filters"
        aria-expanded="${open}">
  More filters
</button>
<div id="filters" class="panel${open ? " open" : ""}"${open ? "" : " inert"}>
${visible.map((s) => `  <label><input type="checkbox"> ${s}</label>`).join("\n")}
</div>`}
      css={
        `.panel {
  height: 0;
  overflow: hidden;
}

.panel.open { height: auto; }` +
        (on && !reduce
          ? `

@media (prefers-reduced-motion: no-preference) {
  .panel {
    interpolate-size: allow-keywords;
    transition: height 400ms ease;
  }
}`
          : "")
      }
      js={`const button = document.querySelector('[aria-controls="filters"]');
const panel = document.getElementById("filters");

button.addEventListener("click", () => {
  const open = panel.classList.toggle("open");
  panel.inert = !open;
  button.setAttribute("aria-expanded", String(open));
});`}
    >
      <div className={styles.palette}>
        <label>
          Options{" "}
          <select value={count} onChange={(e) => setCount(Number(e.target.value))}>
            {[3, 6, 9, 12, 15].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={reduce || system}
            disabled={system}
            onChange={(e) => setReduce(e.target.checked)}
          />
          {system ? "Reduced motion enabled by your device" : "Simulate reduced motion"}
        </label>
      </div>
      <button
        className={styles.primary}
        aria-controls="filters"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        More filters <span aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
      <div
        id="filters"
        className={styles.panel}
        inert={!open}
        data-motion={on && !reduce}
        data-open={open}
      >
        {visible.map((s) => (
          <label key={s}>
            <input type="checkbox" />
            {s}
          </label>
        ))}
      </div>
    </Example>
  );
}

const popoverHTML = `<button popovertarget="info">Details</button>
<div id="info" popover>
  CSS Grid works in two dimensions.
</div>`;
// Keep the viewport mounted so moving the button preserves an open native popover.
const viewport = `<!doctype html><html lang="en"><head><style>
body{margin:0;box-sizing:border-box;display:grid;justify-items:center;align-items:start;padding:14px;height:100vh;font:17px/1.45 system-ui;color:#0f2346;overflow:clip}
body.bottom{align-items:end;padding-bottom:38px}
button{background:#003cb7;color:white;padding:10px 18px;font:inherit;border:0;border-radius:10px;cursor:pointer}
button:focus-visible{outline:3px solid #0f2346;outline-offset:3px}
[popover]{position:fixed;width:min(190px,70vw);background:#0f2346;color:white;padding:14px;border:0;border-radius:10px;text-align:center}
</style><style id="placement"></style></head><body>${popoverHTML}</body></html>`;
function Anchor({
  mode,
  supported,
  native,
}: {
  mode: number;
  supported: boolean;
  native: boolean;
}) {
  const [bottom, move] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const css = mode
    ? `[popover] {
  inset: auto;
  margin: 8px;
  position-area: bottom;
  align-self: unsafe start;${mode === 2 ? "\n  position-try-fallbacks: flip-block;" : ""}
}`
    : "/* Default browser positioning */";
  function sync() {
    const doc = frame.current?.contentDocument;
    const sheet = doc?.getElementById("placement");
    if (!doc || !sheet) return;
    doc.body.classList.toggle("bottom", bottom);
    sheet.textContent = supported ? css : "";
  }
  useEffect(sync, [bottom, css, supported, native]);
  return (
    <Example html={popoverHTML} css={css}>
      {native ? (
        <>
          <button onClick={() => move(!bottom)}>Move to {bottom ? "top" : "bottom"}</button>
          <iframe ref={frame} onLoad={sync} title="Details popover demo" srcDoc={viewport} />
          <p role="status">
            {bottom && mode === 1 && supported
              ? "The popover runs out of room. Choose Flip to try above the button."
              : "The Details button is the implicit anchor."}
          </p>
        </>
      ) : (
        <p>CSS Grid works in two dimensions.</p>
      )}
    </Example>
  );
}
