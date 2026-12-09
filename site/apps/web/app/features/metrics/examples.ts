export type Metric = "pac" | "acd" | "mtup";
export type Unit = "%" | "€" | "h" | "calls" | "changes";
type Measure = { label: string; value: number | null; unit: Unit };
type Example = {
  title: string;
  discussion: number;
  question: string;
  fields: string[];
  initial: [string[], string[]];
  variation: string[];
  action: string;
  instructions: string;
  formula: string;
  evidence: string;
};

export const examples: Record<Metric, Example> = {
  pac: {
    title: "Percentage Asymmetric Credentials",
    discussion: 34,
    question: "Can PAC rise without a single new asymmetric call?",
    fields: ["Asymmetric", "Known other", "Unknown method"],
    initial: [
      ["60", "40", "0"],
      ["60", "15", "25"],
    ],
    variation: ["60", "40", "0"],
    action: "Resolve May’s 25 unknowns as other",
    instructions:
      "Count calls at one API boundary. Use whole numbers and keep unknown methods visible.",
    formula:
      "100 × asymmetric calls ÷ calls with a known method. Verified share uses all observed calls.",
    evidence:
      "Match each TRACE invocation to the gateway’s verified caller method. A signed record alone cannot prove how the caller authenticated. Reconcile observed volume with gateway counts.",
  },
  acd: {
    title: "Automated Compliance Dividend",
    discussion: 37,
    question: "How much of the dividend is cash, and how much is time?",
    fields: [
      "Manual review (h)",
      "Manual audit (€)",
      "Remaining review (h)",
      "Remaining audit (€)",
      "Allocated setup (€)",
      "GovOps work (h)",
      "Hosting (€)",
    ],
    initial: [
      ["100", "2000", "60", "1200", "1000", "10", "1000"],
      ["100", "2000", "45", "900", "1000", "10", "1000"],
    ],
    variation: ["100", "2000", "63.75", "900", "1000", "10", "1000"],
    action: "Add 18.75 h to May’s example",
    instructions:
      "100 comparable assessments per month. Review costs €80/h and GovOps work costs €100/h. Setup was paid earlier. Payroll is fixed.",
    formula:
      "Manual cost − remaining cost − GovOps investment (allocated setup, operations and hosting). Period ROI divides the dividend by investment. Recurring cash savings count avoided audit fees less hosting.",
    evidence:
      "Use TRACE records and assessment results to identify equivalent work. Reconcile review hours, invoices, staffing rates and setup allocations with Finance. A trace alone cannot establish savings.",
  },
  mtup: {
    title: "Mean Time to Update Policy",
    discussion: 35,
    question: "Did policy updates get faster, or are slow changes still open?",
    fields: ["Change 1", "Change 2", "Change 3"],
    initial: [
      ["2", "4", "6"],
      ["1", "3", "open"],
    ],
    variation: ["1", "3", "20"],
    action: "Confirm May’s third change at 20 h",
    instructions:
      "Enter elapsed hours or “open” for each approval. Each cohort has had 168 hours of follow-up. Later confirmations count as incomplete at the cut-off.",
    formula:
      "Sum of hours from final approval to confirmed enforcement at every required target ÷ changes confirmed within 168 hours. Completion uses all three approvals.",
    evidence:
      "Join change approvals and the target roster to policy versions and observed decisions or probes at each target. Compare the same deployment type. A release timestamp alone is insufficient.",
  },
};

function measure(label: string, value: number | null, unit: Unit): Measure {
  return { label, value, unit };
}

function percent(n: number, d: number) {
  return d > 0 ? (100 * n) / d : null;
}

export function parseInput(metric: Metric, raw: string) {
  const text = raw.trim();
  if (metric === "mtup" && text.toLowerCase() === "open") return null;
  if (!/^\d+(?:\.\d+)?$/.test(text)) return NaN;
  const n = Number(text);
  if (n > 1e12 || (metric === "pac" && !Number.isInteger(n))) return NaN;
  return n;
}

// The examples use aggregate inputs. They do not validate or ingest evidence.
export function calculate(metric: Metric, inputs: string[], comparable = true): Measure[] | null {
  const numbers = inputs.map((raw) => parseInput(metric, raw));
  if (numbers.length !== examples[metric].fields.length || numbers.some(Number.isNaN)) return null;
  if (metric === "mtup") {
    const confirmed = numbers.filter((v): v is number => v !== null && v <= 168);
    const count = confirmed.length;
    return [
      measure("MTUP", count ? confirmed.reduce((a, b) => a + b, 0) / count : null, "h"),
      measure("Confirmed", count, "changes"),
      measure("Completion", percent(count, numbers.length), "%"),
    ];
  }
  const [a = 0, b = 0, c = 0, d = 0, e = 0, f = 0, g = 0] = numbers.map((v) => v ?? 0);
  if (metric === "pac") {
    const total = a + b + c;
    return [
      measure("PAC", percent(a, a + b), "%"),
      measure("Verified share", percent(a, total), "%"),
      measure("Unknown share", percent(c, total), "%"),
      measure("Observed calls", total, "calls"),
    ];
  }
  if (!comparable) return null;
  const baseline = a * 80 + b;
  const remaining = c * 80 + d;
  const investment = e + f * 100 + g;
  const net = baseline - remaining - investment;
  return [
    measure("Estimated ACD", net, "€"),
    measure("Recurring cash", b - d - g, "€"),
    measure("Period ROI", percent(net, investment), "%"),
    measure("Manual baseline", baseline, "€"),
    measure("Remaining cost", remaining, "€"),
    measure("Investment", investment, "€"),
  ];
}
