import LoanSizer from "@/components/LoanSizer";
import { Button, Card, Pill } from "@/components/ui";

export default function Page() {
  return (
    <main>
      <header className="mx-auto max-w-6xl px-6 py-10">
        <nav className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-2xl bg-black text-white grid place-items-center text-sm font-semibold">
              AL
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold tracking-tight">
                Apartment Loan Calculator
              </div>
              <div className="text-xs text-black/45">
                Stabilized multifamily sizing tool
              </div>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-5 text-sm text-black/70">
            <a href="#tool">Calculator</a>
            <a href="#how">How it works</a>
            <a href="/privacy">Privacy</a>
            <a href="/terms">Terms</a>
          </div>
        </nav>

        <div className="mt-12 grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Pill>Stabilized only</Pill>
              <Pill>Indicative proceeds</Pill>
              <Pill>NOI calculator</Pill>
            </div>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">
              Estimate apartment loan proceeds in 60 seconds.
            </h1>
            <p className="mt-4 text-base text-black/60">
              A clean, transparent sizing tool for stabilized multifamily.
              Enter the basics, see an indicative range, then request a more
              precise review.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a href="#tool" className="no-underline">
                <Button>Open calculator</Button>
              </a>
              <a href="#how" className="no-underline">
                <Button variant="ghost">How it works</Button>
              </a>
            </div>
            <div className="mt-6 text-xs text-black/45">
              No logins. No hidden marketplace. Just a fast starting point.
            </div>
          </div>

          <Card className="p-6">
            <div className="text-sm font-semibold tracking-tight">
              What you’ll get
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                ["NOI", "Auto‑calculated from the numbers you enter."],
                ["Proceeds range", "Indicative sizing based on common constraints."],
                ["Rate band", "Market‑based range (not a quote)."],
                ["Fast follow‑up", "Unlock a more precise review with contact info."],
              ].map(([t, d]) => (
                <div key={t} className="rounded-3xl border border-black/10 p-4">
                  <div className="text-sm font-medium">{t}</div>
                  <div className="mt-1 text-xs text-black/55">{d}</div>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-3xl border border-black/10 bg-black/[0.02] p-4 text-xs text-black/55">
              Disclaimer: results are indicative estimates only and not a commitment,
              approval, or locked quote.
            </div>
          </Card>
        </div>
      </header>

      <section id="tool" className="mx-auto max-w-6xl px-6 pb-16">
        <LoanSizer />
      </section>

      <section id="how" className="mx-auto max-w-6xl px-6 pb-20">
        <div className="grid gap-8 lg:grid-cols-3">
          {[
            [
              "1) Enter basics",
              "Address, unit count, stabilized status, and optional proceeds request.",
            ],
            [
              "2) Add income & expenses",
              "We calculate NOI instantly (income minus operating expenses).",
            ],
            [
              "3) See an indicative range",
              "We show a proceeds range and a market rate band, then you can request a tighter review.",
            ],
          ].map(([t, d]) => (
            <div key={t} className="rounded-3xl border border-black/10 p-6">
              <div className="text-sm font-semibold tracking-tight">{t}</div>
              <div className="mt-2 text-sm text-black/60">{d}</div>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-3xl border border-black/10 bg-gradient-to-b from-black/[0.03] to-white p-6">
          <div className="text-sm font-semibold tracking-tight">
            Want this to be even more accurate?
          </div>
          <div className="mt-2 text-sm text-black/60">
            In v2, we can add rent roll/T‑12 upload, subsidy handling, and market
            assumptions by metro — still keeping the Apple‑clean feel.
          </div>
        </div>

        <footer className="mt-10 flex flex-col gap-2 text-xs text-black/45 sm:flex-row sm:items-center sm:justify-between">
          <div>© {new Date().getFullYear()} Apartment Loan Calculator</div>
          <div className="flex gap-4">
            <a href="/privacy">Privacy</a>
            <a href="/terms">Terms</a>
          </div>
        </footer>
      </section>
    </main>
  );
}
