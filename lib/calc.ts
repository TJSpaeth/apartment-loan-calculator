export type SizingInput = {
  units: number;
  stabilized: boolean;
  annualIncome: number; // gross
  annualExpenses: number;
  requestedLoan?: number;
};

export type SizingOutput = {
  noi: number;
  valueRange: [number, number];
  proceedsRange: [number, number];
  rateRange: [number, number];
  notes: string[];
  drivers: string[];
};

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function roundTo(n: number, step: number) {
  return Math.round(n / step) * step;
}

// Approximate annual debt constant for 30-year amort, fixed rate.
// This is a simplification for indicative sizing only.
function debtConstant(rate: number) {
  const r = rate; // decimal e.g. 0.06
  const n = 30 * 12;
  const m = r / 12;
  const pmt = (m * Math.pow(1 + m, n)) / (Math.pow(1 + m, n) - 1);
  return pmt * 12; // annualized payment per $1 principal
}

export function sizeDeal(input: SizingInput): SizingOutput {
  const noi = Math.max(0, input.annualIncome - input.annualExpenses);

  // Market assumptions (edit anytime):
  const capLow = 0.0525; // 5.25%
  const capHigh = 0.0625; // 6.25%
  const ltvMax = 0.75;

  // Rate band shown to user (indicative)
  const rateLow = 0.056;
  const rateHigh = 0.066;

  // DSCR assumptions for stabilized MF
  const dscrTight = 1.20;
  const dscrConservative = 1.30;

  // Value implied from NOI via cap band
  const valueHigh = noi > 0 ? noi / capLow : 0;
  const valueLow = noi > 0 ? noi / capHigh : 0;

  // LTV proceeds
  const ltvHigh = valueHigh * ltvMax;
  const ltvLow = valueLow * ltvMax;

  // DSCR proceeds (use debt constant at the ends of rate range)
  const dcLow = debtConstant(rateLow);
  const dcHigh = debtConstant(rateHigh);

  // Lower rate = higher proceeds; lower DSCR = higher proceeds
  const dscrHigh = noi > 0 ? noi / (dscrTight * dcLow) : 0;
  const dscrLow = noi > 0 ? noi / (dscrConservative * dcHigh) : 0;

  // Combine constraints: proceeds can't exceed either LTV or DSCR
  const proceedsMax = Math.min(ltvHigh, dscrHigh);
  const proceedsMin = Math.min(ltvLow, dscrLow);

  const pMin = roundTo(Math.max(0, proceedsMin), 50000);
  const pMax = roundTo(Math.max(pMin, proceedsMax), 50000);

  const vMin = roundTo(Math.max(0, valueLow), 50000);
  const vMax = roundTo(Math.max(vMin, valueHigh), 50000);

  const notes: string[] = [
    "Indicative sizing only — not a commitment, approval, or a locked quote.",
    "Final proceeds and pricing depend on full underwriting, third‑party reports, and market conditions.",
  ];

  const drivers: string[] = [
    "NOI (income minus operating expenses)",
    "DSCR constraint (typical stabilized underwriting)",
    "LTV constraint (value implied from cap range)",
    "Interest rate environment",
  ];

  // Guardrails for obviously broken inputs
  const flags: string[] = [];
  if (input.units < 5) flags.push("This tool is geared to 5+ unit multifamily.");
  if (!input.stabilized) flags.push("This tool is intended for stabilized assets.");
  if (noi <= 0) flags.push("NOI appears to be ≤ 0 — sizing will not be meaningful.");

  return {
    noi,
    valueRange: [vMin, vMax],
    proceedsRange: [pMin, pMax],
    rateRange: [rateLow, rateHigh],
    notes: [...notes, ...flags],
    drivers,
  };
}

export function fmtMoney(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export function fmtPct(n: number) {
  return `${(n * 100).toFixed(2)}%`;
}
