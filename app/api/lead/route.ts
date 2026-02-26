import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";

const leadSchema = z.object({
  address: z.string(),
  units: z.number(),
  stabilized: z.boolean(),
  annualIncome: z.number(),
  annualExpenses: z.number(),
  noi: z.number(),
  requestedLoan: z.number().optional(),
  sizing: z.any().optional(),
  contact: z.object({
    name: z.string(),
    email: z.string(),
    phone: z.string().optional(),
    consent: z.boolean(),
  }),
});

function fmtMoney(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = leadSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
    }

    const to = process.env.LEADS_TO || "tj.spaeth@greyco.com";
    const resendKey = process.env.RESEND_API_KEY;

    // If no email provider is configured yet, still return success (so you can test UX),
    // but include a helpful response.
    if (!resendKey) {
      return NextResponse.json({
        ok: true,
        warning:
          "RESEND_API_KEY not set. Submission accepted (test mode), but no email was sent.",
      });
    }

    const resend = new Resend(resendKey);
    const d = parsed.data;

    const proceeds = d.sizing?.proceedsRange
      ? `${fmtMoney(d.sizing.proceedsRange[0])} – ${fmtMoney(d.sizing.proceedsRange[1])}`
      : "n/a";

    const rate = d.sizing?.rateRange
      ? `${(d.sizing.rateRange[0] * 100).toFixed(2)}% – ${(d.sizing.rateRange[1] * 100).toFixed(2)}%`
      : "n/a";

    const subject = `New Lead — ${d.address} (${d.units} units)`;
    const text = [
      "New ApartmentLoanCalculator.com submission",
      "",
      "CONTACT",
      `Name: ${d.contact.name}`,
      `Email: ${d.contact.email}`,
      `Phone: ${d.contact.phone || "—"}`,
      `Consent: ${d.contact.consent ? "Yes" : "No"}`,
      "",
      "PROPERTY",
      `Address: ${d.address}`,
      `Units: ${d.units}`,
      `Stabilized: ${d.stabilized ? "Yes" : "No"}`,
      "",
      "NUMBERS",
      `Annual Income: ${fmtMoney(d.annualIncome)}`,
      `Annual Expenses: ${fmtMoney(d.annualExpenses)}`,
      `NOI: ${fmtMoney(d.noi)}`,
      `Requested Proceeds: ${d.requestedLoan ? fmtMoney(d.requestedLoan) : "Maximize"}`,
      "",
      "INDICATIVE OUTPUT",
      `Proceeds Range: ${proceeds}`,
      `Rate Range: ${rate}`,
      "",
      "Raw JSON (for CRM/webhook use):",
      JSON.stringify(d, null, 2),
    ].join("\n");

    await resend.emails.send({
      from: "Apartment Loan Calculator <leads@apartmentloancalculator.com>",
      to,
      replyTo: d.contact.email,
      subject,
      text,
    });

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "Server error." },
      { status: 500 }
    );
  }
}
