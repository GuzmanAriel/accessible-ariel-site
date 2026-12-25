"use client";
import { useState, useEffect, useRef } from "react";
import lab from "../css-lab/lab.module.scss";
import ui from "./demos.module.scss";

function Example({ code, children, note, reset }) {
  const [copied, setCopied] = useState("");
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(""), 2300);
    return () => clearTimeout(id);
  }, [copied]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied("Copied!");
    } catch {
      setCopied("Select the code to copy it manually.");
    }
  }
  return (
    <div className={lab.demo}>
      <div className={ui.box}>
        {children}
        <div className={lab.tools}>
          <span className={lab.support}>{note}</span>
          <button className={lab.reset} onClick={reset}>
            Reset
          </button>
        </div>
      </div>
      <div className={lab.snippet}>
        <div>
          <strong>JavaScript</strong>
          <button onClick={copy}>Copy code</button>
        </div>
        <span role="status">{copied}</span>
        <pre>
          <code>
            {code
              .split(
                /("[^"]*"|'[^']*'|\b(?:const|let|for|of|using|try|catch|finally|return|if|new|await|async|function|throw|true|false|undefined)\b|\.\w+(?=\())/g
              )
              .map((s, i) =>
                i % 2 ? (
                  <span key={i} className={/^["']/.test(s) ? lab.value : lab.token}>
                    {s}
                  </span>
                ) : (
                  s
                )
              )}
          </code>
        </pre>
      </div>
    </div>
  );
}
function Select({ label, options, value, change, disabled }) {
  return (
    <label>
      {label}
      <select disabled={disabled} value={value} onChange={(e) => change(e.target.value)}>
        {options.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  );
}
const catalog = ["Tote", "Mug", "Journal", "Headset", "Cap", "Bottle", "Lamp"];
const stock = [1, 3, 4, 6];
export function Catalog() {
  const [limit, setLimit] = useState("3"),
    [result, setResult] = useState(null);
  function run(count) {
    setLimit(count);
    const n = Number(count),
      products = Array.from({ length: 1000 }, (_, i) => ({
        id: i + 1,
        inStock: i < 7 ? stock.includes(i) : i % 3 !== 0,
      }));
    let full = 0,
      lazy = 0;
    const first = products
      .filter((p) => {
        full++;
        return p.inStock;
      })
      .slice(0, n);
    const it = products.values();
    const native = !!(it.filter && it.take && it.toArray);
    const matches = (p) => {
      lazy++;
      return p.inStock;
    };
    let taken = [];
    if (native) taken = it.filter(matches).take(n).toArray();
    else {
      for (const p of products) {
        if (matches(p)) taken.push(p);
        if (taken.length === n) break;
      }
    }
    setResult({ full, lazy, native, ids: taken.map((p) => p.id), total: first.length });
  }
  const code = `const products = Array.from({ length: 1000 }, (_, i) => ({
  id: i + 1,
  inStock: i < 7 ? [1, 3, 4, 6].includes(i) : i % 3 !== 0
}));

const arrayResult = products.filter(p => p.inStock).slice(0, ${limit});
const iteratorResult = products.values()
  .filter(p => p.inStock)
  .take(${limit})
  .toArray();

console.log(arrayResult, iteratorResult);`;
  return (
    <Example
      code={code}
      reset={() => {
        setLimit("3");
        setResult(null);
      }}
      note={
        result && !result.native
          ? "Iterator Helpers unavailable. A loop demonstrates early stopping."
          : "Showing the first 7 of 1,000 products."
      }
    >
      <div className={ui.controls}>
        <Select
          label="Products to show"
          options={["1", "2", "3", "4"]}
          value={limit}
          change={run}
        />
        <button className={lab.primary} onClick={() => run(limit)}>
          Run comparison
        </button>
      </div>
      <div className={ui.tiles}>
        {catalog.map((s, i) => (
          <div
            key={s}
            data-hit={result?.ids.includes(i + 1)}
            style={{ animationDelay: i * 85 + "ms" }}
          >
            <span aria-hidden="true">{["👜", "☕", "📓", "🎧", "🧢", "🧴", "💡"][i]}</span>
            {s}
            <small>{stock.includes(i) ? "In stock" : "Sold out"}</small>
          </div>
        ))}
      </div>
      <div role="status" className={ui.output}>
        {result ? (
          <>
            <div className={ui.stats}>
              <strong>Array · {result.full.toLocaleString("en-US")} checked</strong>
              <strong>Iterator · {result.lazy} checked</strong>
            </div>
            {result.total} {result.total === 1 ? "match" : "matches"} ·{" "}
            {result.ids.map((id) => catalog[id - 1]).join(", ")}
          </>
        ) : (
          "Run the comparison to see how many products each method checks."
        )}
      </div>
    </Example>
  );
}

const zones = ["America/Los_Angeles", "UTC", "America/New_York", "Asia/Tokyo"];
const ops = ["Same date", "+ 7 days", "− 1 month", "+ 2 weeks", "Days apart"];
const changes = [
  "",
  "add({ days: 7 })",
  "subtract({ months: 1 })",
  "add({ weeks: 2 })",
  "until(date.add({ days: 7 })).days",
];
function calendarResult(value, op) {
  if (op === 4) return "7 days";
  const d = new Date(value);
  if (op === 1 || op === 3) d.setUTCDate(d.getUTCDate() + (op === 1 ? 7 : 14));
  if (op === 2) {
    const day = d.getUTCDate();
    d.setUTCDate(0);
    d.setUTCDate(Math.min(day, d.getUTCDate()));
  }
  return d.toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });
}
export function Calendar() {
  const initial = "2026-12-25";
  const [value, setValue] = useState(initial),
    [zone, setZone] = useState(zones[0]),
    [op, setOp] = useState(0),
    [native, setNative] = useState(false);
  useEffect(() => setNative(!!globalThis.Temporal?.PlainDate), []);
  let result = "",
    formatted = "";
  if (value && Number.isFinite(Date.parse(value))) {
    formatted = new Date(value).toLocaleDateString("en-US", { dateStyle: "long", timeZone: zone });
    if (native) {
      const date = globalThis.Temporal.PlainDate.from(value);
      result =
        op === 4
          ? date.until(date.add({ days: 7 })).days + " days"
          : [date, date.add({ days: 7 }), date.subtract({ months: 1 }), date.add({ weeks: 2 })][
              op
            ].toLocaleString("en-US", { dateStyle: "long" });
    } else result = calendarResult(value, op);
  }
  const code = `const value = "${value || initial}";
const timeZone = "${zone}";
console.log(new Date(value).toLocaleDateString("en-US", {
  dateStyle: "long", timeZone
}));

const date = Temporal.PlainDate.from(value);
console.log(date${op ? "." + changes[op] : ""});`;
  return (
    <Example
      code={code}
      reset={() => {
        setValue(initial);
        setZone(zones[0]);
        setOp(0);
      }}
      note={
        native
          ? "The original PlainDate stays the same."
          : "Temporal unavailable. Showing equivalent calendar math using UTC."
      }
    >
      <div className={ui.controls}>
        <label>
          Event date
          <input
            type="date"
            min="0001-01-01"
            max="9999-12-31"
            value={value}
            onChange={(e) => setValue(e.target.validity.valid ? e.target.value : "")}
          />
        </label>
        <Select label="Display time zone" options={zones} value={zone} change={setZone} />
      </div>
      <div className={ui.controls}>
        {ops.map((s, i) => (
          <button key={s} aria-pressed={i === op} onClick={() => setOp(i)}>
            {s}
          </button>
        ))}
      </div>
      <div role="status" className={ui.output}>
        {formatted ? (
          <div className={ui.stats}>
            <div>
              Date · original instant<strong>{formatted}</strong>
            </div>
            <div>
              PlainDate · {ops[op]}
              <strong>{result}</strong>
            </div>
          </div>
        ) : (
          "Choose a valid date."
        )}
      </div>
    </Example>
  );
}

const methods = ["No cleanup on error", "try / finally", "using"];
const outcomes = ["Success", "Failure", "Cancel manually"];
// Each simulated save owns its timer, including the intentionally stuck example.
async function managedSave(resource, save) {
  using loading = resource;
  await save();
}
export function Cleanup() {
  const [method, setMethod] = useState(methods[0]),
    [outcome, setOutcome] = useState(outcomes[1]);
  const [elapsed, setElapsed] = useState(0),
    [status, setStatus] = useState("Ready"),
    [busy, setBusy] = useState(false);
  const current = useRef(null);
  function stop() {
    const job = current.current;
    current.current = null;
    job?.cancel();
    job?.dispose();
  }
  useEffect(() => stop, []);
  function reset() {
    stop();
    setBusy(false);
    setElapsed(0);
    setStatus("Ready");
  }
  const modern = method === methods[2];
  const available = typeof Symbol.dispose === "symbol";
  async function run() {
    setBusy(true);
    setStatus("Saving…");
    setElapsed(0);
    const timer = setInterval(() => setElapsed((t) => t + 1), 1000);
    const job = { dispose: () => clearInterval(timer), cancel: () => {} };
    current.current = job;
    const save = () =>
      new Promise((resolve, reject) => {
        const timeout = setTimeout(
          () => (outcome === "Failure" ? reject(new Error("Save failed")) : resolve()),
          outcome === "Cancel manually" ? 12000 : 3200
        );
        job.cancel = () => {
          clearTimeout(timeout);
          reject(new Error("Save canceled"));
        };
      });
    try {
      if (modern && Symbol.dispose) await managedSave({ [Symbol.dispose]: job.dispose }, save);
      else if (method === methods[0]) {
        await save();
        job.dispose();
      } else {
        try {
          await save();
        } finally {
          job.dispose();
        }
      }
      if (current.current === job) setStatus("Changes saved");
    } catch (error) {
      if (current.current !== job) return;
      setStatus(error.message);
      if (method === methods[0]) return;
    }
    if (current.current === job) {
      current.current = null;
      setBusy(false);
    }
  }
  const body = modern
    ? `function startLoading() {
  const id = setInterval(() => console.log("Saving…"), 1000);
  return { [Symbol.dispose]() { clearInterval(id); } };
}

async function saveChanges() {
  using loading = startLoading();
  await saveProfile();
}`
    : `async function saveChanges() {
  const id = setInterval(() => console.log("Saving…"), 1000);
  ${method === methods[1] ? "try {\n    await saveProfile();\n  } finally {\n    clearInterval(id);\n  }" : "await saveProfile();\n  clearInterval(id);"}
}`;
  const code = `async function saveProfile() {
  await new Promise(resolve => setTimeout(resolve, 3200));
  ${outcome === "Success" ? 'console.log("Changes saved");' : outcome === "Failure" ? 'throw new Error("Save failed");' : 'throw new Error("Save canceled");'}
}

${body}

saveChanges().catch(error => console.log(error.message));`;
  return (
    <Example
      code={code}
      reset={reset}
      note={
        modern && !available
          ? "This browser uses finally for cleanup. The sample shows using."
          : "Reset stops the timer, including after a failed save."
      }
    >
      <div className={ui.controls}>
        <Select
          label="Cleanup"
          value={method}
          options={methods}
          change={setMethod}
          disabled={busy}
        />
        <Select
          label="Outcome"
          value={outcome}
          options={outcomes}
          change={setOutcome}
          disabled={busy}
        />
        <button className={lab.primary} disabled={busy} onClick={run}>
          Save changes
        </button>
        {status === "Saving…" && outcome === "Cancel manually" && (
          <button onClick={() => current.current?.cancel()}>Cancel save</button>
        )}
      </div>
      <div className={ui.output}>
        <strong role="status">
          {status} · Timer {busy ? "running" : "stopped"}
        </strong>
        <div role="timer">{elapsed} seconds</div>
      </div>
    </Example>
  );
}

const modes = ["JSON.parse()", "BigInt(value)", "BigInt(context.source)"];
const ids = ["9007199254740992", "9007199254740993"];
export function Orders() {
  const [mode, setMode] = useState(-1),
    [pair, setPair] = useState(false);
  const response = pair
    ? '[{"orderId":9007199254740992},{"orderId":9007199254740993}]'
    : '{"orderId":9007199254740993,"customer":"Ariel","total":49.99}';
  let fallback = false;
  const data = JSON.parse(response, (key, value, context) => {
    if (key !== "orderId" || mode < 1) return value;
    if (mode === 2 && !context?.source) {
      fallback = true;
      return value;
    }
    return BigInt(mode === 1 ? value : context.source);
  });
  const values = (pair ? data : [data]).map((x) => x.orderId);
  const code = `const response = '${response}';
const result = JSON.parse(response${
    mode > 0
      ? `, (key, value${mode === 2 ? ", context" : ""}) => {
  if (key === "orderId") return ${modes[mode]};
  return value;
}`
      : ""
  });
console.log(${pair ? "result[0].orderId === result[1].orderId" : "result.orderId"});`;
  return (
    <Example
      code={code}
      reset={() => {
        setMode(-1);
        setPair(false);
      }}
      note="The n suffix indicates a BigInt."
    >
      <div className={ui.controls}>
        {modes.map((m, i) => (
          <button key={m} aria-pressed={mode === i} onClick={() => setMode(i)}>
            {m}
          </button>
        ))}
        <button
          className={lab.primary}
          onClick={() => {
            setPair(!pair);
            if (mode < 0) setMode(0);
          }}
        >
          {pair ? "Back to one order" : "Compare IDs"}
        </button>
      </div>
      <div className={ui.output} role="status">
        <div className={ui.stats}>
          <div>
            Order ID in JSON
            {ids.slice(pair ? 0 : 1).map((id) => (
              <strong key={id}>{id}</strong>
            ))}
          </div>
          <div>
            Parsed result
            {mode < 0 ? (
              <p>Choose a method.</p>
            ) : fallback ? (
              <p>
                This browser does not expose context.source. The original IDs are shown alongside
                the code.
              </p>
            ) : (
              values.map((v, i) => (
                <strong key={i}>
                  {String(v)}
                  {typeof v === "bigint" ? "n" : ""}
                </strong>
              ))
            )}
          </div>
        </div>
        {pair && mode >= 0 && !fallback && <b>Equal? {String(values[0] === values[1])}</b>}
      </div>
    </Example>
  );
}

const groceries = [
  ["Apple", "Fruits", "🍎"],
  ["Banana", "Fruits", "🍌"],
  ["Milk", "Dairy", "🥛"],
  ["Cheese", "Dairy", "🧀"],
  ["Coffee", "Drinks", "☕"],
  ["Grapes", "Fruits", "🍇"],
];
const variants = [
  "has + set + get",
  "getOrInsert",
  "getOrInsert + function call",
  "getOrInsertComputed",
];
export function Cart() {
  const [method, setMethod] = useState(variants[0]),
    [items, setItems] = useState([]);
  const i = variants.indexOf(method);
  const cart = new Map();
  let calls = 0,
    alternative = false;
  function createCategory() {
    calls++;
    return [];
  }
  for (const [product, key] of items) {
    if (i === 3 && cart.getOrInsertComputed)
      cart.getOrInsertComputed(key, createCategory).push(product);
    else if (i === 3) {
      alternative = true;
      if (!cart.has(key)) cart.set(key, createCategory());
      cart.get(key).push(product);
    } else {
      const initial = i === 2 ? createCategory() : [];
      if (i && cart.getOrInsert) cart.getOrInsert(key, initial).push(product);
      else {
        alternative = i !== 0;
        if (!cart.has(key)) cart.set(key, initial);
        cart.get(key).push(product);
      }
    }
  }
  const code = `const cart = new Map();
${i > 1 ? 'function createCategory(key) {\n  console.log("Creating", key);\n  return [];\n}\n' : ""}function add(name, key) {
  ${["if (!cart.has(key)) cart.set(key, []);\n  cart.get(key)", "cart.getOrInsert(key, [])", "cart.getOrInsert(key, createCategory(key))", "cart.getOrInsertComputed(key, createCategory)"][i]}.push(name);
}

${(items.length ? items : [groceries[0]]).map(([name, key]) => 'add("' + name + '", "' + key + '");').join("\n")}
console.log(cart);`;
  return (
    <Example
      code={code}
      reset={() => setItems([])}
      note={
        alternative
          ? "This browser uses has, set and get to demonstrate the selected behavior."
          : "Changing the method empties the cart."
      }
    >
      <div className={ui.controls}>
        <Select
          label="Method"
          options={variants}
          value={method}
          change={(s) => {
            setMethod(s);
            setItems([]);
          }}
        />
      </div>
      <div className={ui.tiles}>
        {groceries.map((item) => (
          <button key={item[0]} onClick={() => setItems([...items, item])}>
            <span aria-hidden="true">{item[2]}</span>Add {item[0]}
          </button>
        ))}
      </div>
      <div role="status" className={ui.output}>
        <strong>
          Your cart · {items.length} {items.length === 1 ? "item" : "items"}
        </strong>
        {[...cart].map(([k, v]) => (
          <div key={k}>
            <b>{k}</b> · {v.join(", ")}
          </div>
        ))}
        {i > 1 && <div>createCategory calls · {calls}</div>}
      </div>
    </Example>
  );
}

const names = [
  "Iterator Helpers",
  "Temporal",
  "Explicit Resource Management",
  "JSON.parse",
  "Map.getOrInsert",
  "Iterator.zip",
];
const times = ["01:59", "07:15", "12:54", "18:14", "24:52", "30:31"];
const zipModes = ["shortest", "longest", "strict"];
function* fallbackZip(stamps, mode, pad) {
  for (let i = 0; i < names.length; i++) {
    if (i >= stamps.length) {
      if (mode === "strict") throw new TypeError("Different lengths");
      if (mode === "shortest") return;
    }
    yield [names[i], stamps[i] ?? (pad ? "Coming soon" : undefined)];
  }
}
export function Chapters() {
  const [mode, setMode] = useState("shortest"),
    [missing, setMissing] = useState(false),
    [pad, setPad] = useState(false);
  const [pairs, setPairs] = useState([]),
    [message, setMessage] = useState(""),
    [fallback, setFallback] = useState(false);
  const iterator = useRef(null);
  const stamps = missing ? times.slice(0, -1) : times;
  const padding = mode === "longest" && pad;
  function clear() {
    iterator.current = null;
    setPairs([]);
    setMessage("");
    setFallback(false);
  }
  function run(all) {
    const opts = { mode };
    if (padding) opts.padding = ["Untitled", "Coming soon"];
    const native = typeof globalThis.Iterator?.zip === "function";
    setFallback(!native);
    try {
      if (!iterator.current || all)
        iterator.current = native
          ? globalThis.Iterator.zip([names, stamps], opts)
          : fallbackZip(stamps, mode, padding);
      if (all) {
        const rows = Array.from(iterator.current);
        setPairs(rows);
        setMessage("Complete");
      } else {
        const step = iterator.current.next();
        if (step.done) setMessage("Complete");
        else setPairs([...pairs, step.value]);
      }
    } catch (e) {
      if (all) setPairs([]);
      setMessage("TypeError — the arrays have different lengths.");
    }
  }
  const code = `const features = ${JSON.stringify(names)};
const timestamps = ${JSON.stringify(stamps)};
const chapters = Iterator.zip([features, timestamps], {
  mode: "${mode}"${padding ? ',\n  padding: ["Untitled", "Coming soon"]' : ""}
});
console.log(chapters.toArray());`;
  return (
    <Example
      code={code}
      reset={() => {
        setMode("shortest");
        setMissing(false);
        setPad(false);
        clear();
      }}
      note={
        fallback
          ? "This browser uses a generator to demonstrate Iterator.zip()."
          : "Next consumes one pair. Run all starts from the beginning."
      }
    >
      <div className={ui.controls}>
        <Select
          label="Mode"
          options={zipModes}
          value={mode}
          change={(s) => {
            clear();
            setMode(s);
          }}
        />
        <label>
          <input
            type="checkbox"
            checked={padding}
            disabled={mode !== "longest"}
            onChange={() => {
              clear();
              setPad(!pad);
            }}
          />
          Padding
        </label>
        <button
          onClick={() => {
            clear();
            setMissing(!missing);
          }}
        >
          {missing ? "Restore" : "Remove"} last timestamp
        </button>
        <button disabled={!!message} onClick={() => run(false)}>
          Next
        </button>
        <button className={lab.primary} onClick={() => run(true)}>
          Run all
        </button>
      </div>
      <div className={ui.output}>
        <b>6 features · {stamps.length} timestamps</b>
        <div role="status">
          {pairs.length} {pairs.length === 1 ? "pair" : "pairs"} {message}
        </div>
        {pairs.map(([name, time]) => (
          <div className={ui.row} key={name}>
            {name}
            <strong>{String(time)}</strong>
          </div>
        ))}
      </div>
    </Example>
  );
}
