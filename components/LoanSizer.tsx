"use client";

import * as React from "react";
import { z } from "zod";
import { Button, Card, Input, Label, Pill, cn } from "./ui";
import { fmtMoney, fmtPct, sizeDeal } from "@/lib/calc";

const schema = z.object({
  address: z.string().min(4, "Please enter a property address."),
  units: z.coerce.number().int().min(1).max(5000),
  stabilized: z.enum(["yes", "no"]),
  annualIncome: z.coerce.number().min(0),
  annualExpenses: z.coerce.number().min(0),
  requestedLoan: z.coerce.number().optional(),
});

type Step = 1 | 2 | 3;

export default function LoanSizer() {
  const [step, setStep] = React.useState<Step>(1);
  const [loading, setLoading] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  const [leadSent, setLeadSent] = React.useState(false);

  const [form, setForm] = React.useState({
    address: "",
    units: "100",
    stabilized: "yes",
    annualIncome: "",
    annualExpenses: "",
    requestedLoan: "",
    name: "",
    email: "",
    phone: "",
    consent: true,
  });

  const parsed = React.useMemo(() => {
    const res = schema.safeParse({
      address: form.address,
      units: form.units,
      stabilized: form.stabilized,
      annualIncome: form.annualIncome || 0,
      annualExpenses: form.annualExpenses || 0,
      requestedLoan: form.requestedLoan ? Number(form.requestedLoan) : undefined,
    });
    return res;
  }, [form]);

  const sizing = React.useMemo(() => {
    if (!parsed.success) return null;
    return sizeDeal({
      units: Number(form.units),
      stabilized: form.stabilized === "yes",
      annualIncome: Number(form.annualIncome || 0),
      annualExpenses: Number(form.annualExpenses || 0),
      requestedLoan: form.requestedLoan ? Number(form.requestedLoan) : undefined,
    });
  }, [parsed, form]);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((p) => ({ ...p, [key]: value }));
  }

  const noi =
    (Number(form.annualIncome || 0) || 0) - (Number(form.annualExpenses || 0) || 0);

  async function submitLead() {
    setErr(null);
    setLoading(true);
    setLeadSent(false);

    try {
      const payload = {
        address: form.address,
        units: Number(form.units),
        stabilized: form.stabilized === "yes",
        annualIncome: Number(form.annualIncome || 0),
        annualExpenses: Number(form.annualExpenses || 0),
        noi,
        requestedLoan: form.requestedLoan ? Number(form.requestedLoan) : undefined,
        sizing,
        contact: {
          name: form.name,
          email: form.email,
          phone: form.phone,
          consent: form.consent,
        },
      };

      const r = await fetch("/api/lead", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });

      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j?.error || "Could not submit. Please try again.");
      setLeadSent(true);
    } catch (e: any) {
      setErr(e?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="overflow-hidden">
      <div className="border-b border-black/10 bg-gradient-to-b from-black/[0.03] to-white px-6 py-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Pill>Stabilized multifamily</Pill>
              <Pill>60‑second sizing</Pill>
              <Pill>Apple‑clean UI</Pill>
            </div>
            <h2 className="mt-3 text-lg font-semibold tracking-tight">
              Estimate proceeds & rate range
            </h2>
            <p className="mt-1 text-sm text-black/60">
              Enter high‑level numbers to see an indicative range. Then unlock a
              more precise review.
            </p>
          </div>
          <div className="hidden sm:block text-right">
            <div className="text-xs text-black/45">Step</div>
            <div className="mt-1 text-sm font-medium">{step} of 3</div>
          </div>
        </div>
      </div>

      <div className="px-6 py-6">
        {/* Step 1 */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <Label>Property address</Label>
                <Input
                  placeholder="123 Main St, Dallas, TX"
                  value={form.address}
                  onChange={(e) => set("address", e.target.value)}
                />
              </div>
              <div>
                <Label># of units</Label>
                <Input
                  inputMode="numeric"
                  value={form.units}
                  onChange={(e) => set("units", e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label>Stabilized?</Label>
                <div className="mt-2 flex gap-2">
                  {(["yes", "no"] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => set("stabilized", v)}
                      className={cn(
                        "flex-1 rounded-2xl border px-4 py-3 text-sm transition",
                        form.stabilized === v
                          ? "border-black/25 bg-black/[0.04]"
                          : "border-black/10 hover:bg-black/[0.02]"
                      )}
                    >
                      {v === "yes" ? "Yes" : "No"}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-black/45">
                  We focus on stabilized assets. If not stabilized, you can still
                  leave your info and we’ll follow up.
                </p>
              </div>
              <div className="sm:col-span-2">
                <Label>Requested proceeds (optional)</Label>
                <Input
                  inputMode="numeric"
                  placeholder="e.g. 8,500,000"
                  value={form.requestedLoan}
                  onChange={(e) => set("requestedLoan", e.target.value)}
                />
                <p className="mt-2 text-xs text-black/45">
                  Leave blank if you want “maximize proceeds.”
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="text-xs text-black/45">
                No logins. No spam. Just an indicative range.
              </div>
              <Button
                onClick={() => {
                  if (!parsed.success) {
                    setErr(parsed.error.issues[0]?.message || "Check inputs.");
                    return;
                  }
                  setErr(null);
                  setStep(2);
                }}
              >
                Continue
              </Button>
            </div>
            {err && <div className="text-sm text-red-600">{err}</div>}
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Annual gross rent / income</Label>
                <Input
                  inputMode="numeric"
                  placeholder="e.g. 1,950,000"
                  value={form.annualIncome}
                  onChange={(e) => set("annualIncome", e.target.value)}
                />
              </div>
              <div>
                <Label>Annual operating expenses</Label>
                <Input
                  inputMode="numeric"
                  placeholder="e.g. 850,000"
                  value={form.annualExpenses}
                  onChange={(e) => set("annualExpenses", e.target.value)}
                />
              </div>
            </div>

            <div className="rounded-3xl border border-black/10 bg-black/[0.02] p-4">
              <div className="flex items-center justify-between">
                <div className="text-xs text-black/45">Calculated NOI</div>
                <div className={cn("text-sm font-semibold", noi < 0 ? "text-red-600" : "")}>
                  {fmtMoney(noi)}
                </div>
              </div>
              <p className="mt-2 text-xs text-black/45">
                NOI = income − operating expenses. (Debt service not included.)
              </p>
            </div>

            <div className="flex items-center justify-between pt-2">
              <Button variant="ghost" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button
                onClick={() => {
                  if (!parsed.success) {
                    setErr(parsed.error.issues[0]?.message || "Check inputs.");
                    return;
                  }
                  setErr(null);
                  setStep(3);
                }}
              >
                See results
              </Button>
            </div>
            {err && <div className="text-sm text-red-600">{err}</div>}
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && sizing && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl border border-black/10 p-4">
                <div className="text-xs text-black/45">Indicative proceeds</div>
                <div className="mt-2 text-lg font-semibold tracking-tight">
                  {fmtMoney(sizing.proceedsRange[0])} – {fmtMoney(sizing.proceedsRange[1])}
                </div>
                <div className="mt-1 text-xs text-black/45">
                  Driven by DSCR & LTV constraints.
                </div>
              </div>
              <div className="rounded-3xl border border-black/10 p-4">
                <div className="text-xs text-black/45">Indicative rate range</div>
                <div className="mt-2 text-lg font-semibold tracking-tight">
                  {fmtPct(sizing.rateRange[0])} – {fmtPct(sizing.rateRange[1])}
                </div>
                <div className="mt-1 text-xs text-black/45">
                  For stabilized MF, subject to market.
                </div>
              </div>
              <div className="rounded-3xl border border-black/10 p-4">
                <div className="text-xs text-black/45">Implied value (cap band)</div>
                <div className="mt-2 text-lg font-semibold tracking-tight">
                  {fmtMoney(sizing.valueRange[0])} – {fmtMoney(sizing.valueRange[1])}
                </div>
                <div className="mt-1 text-xs text-black/45">
                  Uses a generic cap range.
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-black/10 bg-gradient-to-b from-black/[0.03] to-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold tracking-tight">
                    Want more precise terms?
                  </div>
                  <div className="mt-1 text-xs text-black/55">
                    Enter your info and we’ll review and follow up with tighter pricing/proceeds.
                  </div>
                </div>
                <Pill>1–2 minute follow-up</Pill>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div>
                  <Label>Name</Label>
                  <Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Your name" />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@company.com" />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="(555) 555-5555" />
                </div>
              </div>

              <div className="mt-3 flex items-start gap-2">
                <input
                  id="consent"
                  type="checkbox"
                  className="mt-1 h-4 w-4 rounded border-black/20"
                  checked={form.consent}
                  onChange={(e) => set("consent", e.target.checked)}
                />
                <label htmlFor="consent" className="text-xs text-black/55">
                  I consent to be contacted about this request (email/text/call). Reply STOP to opt out.
                </label>
              </div>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Button variant="ghost" onClick={() => setStep(2)}>
                  Back
                </Button>
                <div className="flex items-center gap-3">
                  {leadSent && (
                    <div className="text-sm text-emerald-700">
                      Submitted — we’ll follow up shortly.
                    </div>
                  )}
                  <Button
                    onClick={() => {
                      if (!form.name || !form.email) {
                        setErr("Please add at least your name and email.");
                        return;
                      }
                      if (!form.consent) {
                        setErr("Consent is required to submit.");
                        return;
                      }
                      setErr(null);
                      submitLead();
                    }}
                    disabled={loading}
                  >
                    {loading ? "Submitting…" : "Request precise review"}
                  </Button>
                </div>
              </div>

              {err && <div className="mt-3 text-sm text-red-600">{err}</div>}
            </div>

            <div className="text-xs text-black/45 space-y-2">
              <div className="font-medium text-black/60">Notes</div>
              <ul className="list-disc pl-5">
                {sizing.notes.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
