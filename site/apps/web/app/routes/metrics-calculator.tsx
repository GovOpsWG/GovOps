import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import {
  calculate,
  examples,
  parseInput,
  type Metric,
  type Unit,
} from "~/features/metrics/examples";
import { GITHUB_URL, SITE_NAME } from "~/lib/site";

export function meta() {
  return [{ title: `Metrics calculator | ${SITE_NAME}` }, { name: "robots", content: "noindex" }];
}

const tabs = ["pac", "acd", "mtup"] as const;
const months = ["April", "May"];
const formatter = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 });
const accent = "text-[var(--accent-from)]";
const muted = "text-[var(--ink-muted)]";

function show(value: number | null, unit: Unit, delta = false) {
  if (value === null) return "N/A";
  const sign = value < 0 ? "−" : value > 0 && delta ? "+" : "";
  const number = formatter.format(Math.abs(value));
  if (unit === "€") return sign + "€" + number;
  if (unit === "%") return sign + number + (delta ? " pp" : "%");
  return sign + number + (unit === "h" ? " h" : "");
}

export default function CalculatorPage() {
  const [params] = useSearchParams();
  const metric = tabs.find((id) => id === params.get("metric")) ?? "pac";
  return (
    <div className="mx-auto max-w-6xl px-4 py-9 sm:px-8">
      <div className="flex items-center gap-3 text-xs font-semibold tracking-wider uppercase">
        <Link to="/docs/metrics/proposed_metrics" className={accent}>
          Proposed metrics
        </Link>
        <span className={muted}>/</span>
        <span className={muted}>Preview</span>
      </div>
      <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Metrics calculator</h1>
      <p className={`mt-2 text-sm ${muted}`}>
        Compare two fictional months. Draft measures for discussion. Edits stay in this browser and
        reset when switching examples.
      </p>
      <nav aria-label="Metric examples" className="mt-6 flex gap-2">
        {tabs.map((id) => (
          <Link
            key={id}
            to={`?metric=${id}`}
            preventScrollReset
            aria-current={metric === id ? "page" : undefined}
            className={`rounded-lg border px-5 py-2 text-sm font-semibold ${metric === id ? "border-[var(--accent-from)] bg-[var(--ground-deep)] text-[var(--accent-from)]" : "border-[var(--edge)] hover:border-[var(--accent-from)]"}`}
          >
            {id.toUpperCase()}
          </Link>
        ))}
      </nav>
      <ExamplePanel key={metric} metric={metric} />
    </div>
  );
}

function ExamplePanel({ metric }: { metric: Metric }) {
  const example = examples[metric];
  const [inputs, setInputs] = useState(example.initial);
  const [comparable, setComparable] = useState(true);
  const [first, second] = inputs.map((values) => calculate(metric, values, comparable));
  const incomplete = !first || !second;
  const help =
    metric === "mtup"
      ? "Enter hours or “open”."
      : metric === "pac"
        ? "Enter whole call counts."
        : "Enter non-negative values.";
  const illustration =
    metric === "pac"
      ? "A higher PAC can hide lost evidence. Compare the verified and unknown shares before inferring a migration."
      : metric === "acd"
        ? "Released staff time has economic value even when payroll stays fixed. Only the recurring cash row measures the change in recurring external payments."
        : "Unconfirmed changes stay in the completion denominator. A falling mean with lower completion can hide slow rollouts.";
  return (
    <section className="mt-6" aria-labelledby="example-title">
      <h2 id="example-title" className="text-xl font-semibold sm:text-2xl">
        {example.title}
      </h2>
      <p className={`mt-1 ${muted}`}>{example.question}</p>
      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[1fr_1.12fr]">
        <div className="surface-card p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg font-semibold">Inputs</h3>
            <button
              type="button"
              className={`flex cursor-pointer items-center gap-1.5 text-sm ${accent}`}
              onClick={() => {
                setInputs(example.initial);
                setComparable(true);
              }}
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
          <p className={`mt-2 text-sm/6 ${muted}`}>{example.instructions}</p>
          <div className="mt-4 grid grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-2 gap-y-2.5 text-sm">
            <span />
            {months.map((name) => (
              <span key={name} className={`text-right text-xs font-semibold ${muted}`}>
                {name}
              </span>
            ))}
            {example.fields.map((field, i) => (
              <div key={field} className="contents">
                <span>{field}</span>
                {inputs.map((values, m) => (
                  <input
                    key={m}
                    aria-label={`${months[m]} ${field}`}
                    type="text"
                    inputMode={
                      metric === "mtup" ? "text" : metric === "pac" ? "numeric" : "decimal"
                    }
                    autoComplete="off"
                    maxLength={16}
                    className="w-full min-w-0 rounded-lg border border-[var(--edge-strong)] bg-[var(--ground-deep)] px-2 py-2 text-right text-base tabular-nums aria-invalid:border-rose-500"
                    value={values[i]}
                    aria-invalid={Number.isNaN(parseInput(metric, values[i] ?? ""))}
                    onChange={(event) => {
                      const next: [string[], string[]] = [[...inputs[0]], [...inputs[1]]];
                      next[m as 0 | 1][i] = event.target.value;
                      setInputs(next);
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
          {metric === "acd" && (
            <label className="mt-4 flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                className="mt-1"
                checked={comparable}
                onChange={(e) => setComparable(e.target.checked)}
              />
              Both months cover equivalent work and assurance.
            </label>
          )}
          <button
            type="button"
            className="mt-5 w-full cursor-pointer rounded-lg border border-[var(--edge-strong)] px-3 py-2.5 text-sm font-semibold hover:border-[var(--accent-from)]"
            onClick={() => setInputs([inputs[0], example.variation])}
          >
            {example.action}
          </button>
          <p className={`mt-2 text-xs ${muted}`}>
            Loads an alternative May example. April stays unchanged.
          </p>
        </div>
        <div className="surface-card min-w-0 p-4 sm:p-6">
          <h3 className="text-lg font-semibold">Results</h3>
          <div aria-live="polite" aria-atomic="true">
            {incomplete ? (
              <p className="my-5 text-sm">
                {comparable
                  ? `${help} Use a decimal point where applicable. Maximum 1 trillion per field.`
                  : "Comparison unavailable. Match the scope and assurance level before estimating a dividend."}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="mt-3 w-full text-right text-xs tabular-nums sm:text-sm">
                  <caption className="sr-only">
                    Results for April and May with changes from April
                  </caption>
                  <thead className={muted}>
                    <tr>
                      <th scope="col" className="pb-2 text-left">
                        Measure
                      </th>
                      {[...months, "Change"].map((name) => (
                        <th key={name} scope="col" className="pb-2 pl-2 font-medium">
                          {name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {first.map(({ label, value, unit }, i) => {
                      const later = second[i]?.value ?? null;
                      const change = value === null || later === null ? null : later - value;
                      return (
                        <tr
                          key={label}
                          className={`border-t border-[var(--edge)] ${i === 0 ? "font-bold text-[var(--accent-from)]" : ""}`}
                        >
                          <th scope="row" className="py-3 text-left font-medium">
                            {label}
                          </th>
                          <td className="pl-2 whitespace-nowrap">{show(value, unit)}</td>
                          <td className="pl-2 whitespace-nowrap">{show(later, unit)}</td>
                          <td className="pl-2 whitespace-nowrap">{show(change, unit, true)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <p className={`mt-2 text-xs ${muted}`}>pp = percentage points · N/A = not calculable</p>
          <div className="mt-5 rounded-lg bg-[var(--ground-deep)] p-4 text-sm/6">
            <h4 className={`mb-1 font-semibold ${accent}`}>What to check</h4>
            {illustration}
          </div>
          <p className={`mt-4 text-sm/6 ${muted}`}>{example.formula}</p>
        </div>
      </div>
      <div className="mt-6 border-t border-[var(--edge)] pt-5 text-sm/6">
        <h3 className="font-semibold">Evidence for a real evaluation</h3>
        <p className={`mt-1 max-w-4xl ${muted}`}>{example.evidence}</p>
        <a
          className={`mt-3 inline-flex items-center gap-1 font-medium ${accent}`}
          href={`${GITHUB_URL}/discussions/${example.discussion}`}
        >
          Discuss {metric.toUpperCase()} on GitHub{" "}
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </a>
      </div>
    </section>
  );
}
