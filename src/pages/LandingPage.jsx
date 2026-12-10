import {
  MdApartment,
  MdPayments,
  MdAccountBalanceWallet,
  MdReceiptLong,
  MdInsights,
  MdPhoneIphone,
  MdHomeWork,
  MdPhone,
  MdArrowForward,
  MdCheckCircle,
} from "react-icons/md";
import { FaWhatsapp } from "react-icons/fa";

// ---- Change these in one place ----
const BRAND = "TakaCollect";
const PHONE_DISPLAY = "0791 568 852";
const PHONE_LINK = "tel:+254791568852";
const WHATSAPP_LINK = "https://wa.me/254791568852";
const FEE_PERCENT = 2;

const FEATURES = [
  {
    Icon: MdApartment,
    title: "Garbage collection, organised",
    text: "Add your buildings and customers. See at a glance who has paid and who has not.",
  },
  {
    Icon: MdPayments,
    title: "Automatic M-Pesa payments",
    text: "Every customer gets their own account number. They pay by paybill, it is recorded instantly and they get an SMS receipt.",
  },
  {
    Icon: MdAccountBalanceWallet,
    title: "Your wallet",
    text: "Your earnings build up in your wallet. Withdraw them to your M-Pesa number, with a full log of every payment and withdrawal.",
  },
  {
    Icon: MdReceiptLong,
    title: "Invoices in one click",
    text: "Create monthly invoices for all your customers and print them or save them as PDF.",
  },
  {
    Icon: MdInsights,
    title: "Reports and statistics",
    text: "Daily, monthly and yearly revenue with charts, income per building, and CSV export for your accountant.",
  },
  {
    Icon: MdPhoneIphone,
    title: "Works on your phone",
    text: "Clean, fast and easy to use on any phone or computer. No training needed.",
  },
];

const STEPS = [
  { title: "Register your company", text: "Create your account in a minute." },
  { title: "Add buildings and customers", text: "Each customer gets a payment code automatically." },
  { title: "Get paid, then withdraw", text: "Customers pay by M-Pesa. You track everything and withdraw your earnings." },
];

const PRICING_POINTS = [
  "No setup fee",
  "No monthly subscription",
  "Unlimited buildings and customers",
  "Invoices, reports and SMS receipts included",
];

const PRICING_EXAMPLES = [
  { collected: 50000 },
  { collected: 100000 },
  { collected: 250000 },
];

const kes = (n) => "KES " + Math.round(n).toLocaleString("en-KE");

const primary =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3 text-sm font-semibold text-white " +
  "shadow-lg shadow-green-600/25 transition hover:bg-green-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-green-500/30 " +
  "dark:bg-green-500 dark:text-gray-950 dark:shadow-green-500/20 dark:hover:bg-green-400";

const secondary =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-6 py-3 text-sm font-semibold " +
  "text-gray-800 transition hover:bg-gray-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-green-500/20 " +
  "dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10";

export default function LandingPage({
  onSignIn = () => window.location.assign("/login"),
  onRegister = () => window.location.assign("/signup"),
}) {
  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 dark:bg-gray-950 dark:text-white">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/80 backdrop-blur dark:border-white/10 dark:bg-gray-950/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <a href="#top" className="text-xl font-bold tracking-tight">
            ♻ {BRAND}
          </a>
          <nav className="hidden items-center gap-6 text-sm font-medium text-gray-600 md:flex dark:text-white/70">
            <a href="#features" className="transition hover:text-green-600 dark:hover:text-green-400">
              Features
            </a>
            <a href="#how" className="transition hover:text-green-600 dark:hover:text-green-400">
              How it works
            </a>
            <a href="#pricing" className="transition hover:text-green-600 dark:hover:text-green-400">
              Pricing
            </a>
            <a href="#contact" className="transition hover:text-green-600 dark:hover:text-green-400">
              Contact
            </a>

                  <a
        href="/market/buyers"
        className="hidden text-sm font-semibold text-green-700 hover:underline sm:inline dark:text-green-400"
      >
        Buyers: log in or list
      </a>

          </nav>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onSignIn}
              className="cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold text-gray-700 transition hover:text-green-600 dark:text-white/80 dark:hover:text-green-400"
            >
              Sign in
            </button>
            <button type="button" onClick={onRegister} className={primary + " !px-4 !py-2"}>
              Register
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="relative overflow-hidden px-5 pb-16 pt-14 sm:pt-20">
          <div
            aria-hidden="true"
            className="absolute -top-32 left-1/2 h-96 w-[40rem] -translate-x-1/2 rounded-full bg-green-400/20 blur-3xl dark:bg-green-500/10"
          />
          <div className="relative mx-auto max-w-3xl text-center">
            <p className="mx-auto inline-block rounded-full bg-green-100 px-4 py-1 text-xs font-semibold text-green-800 dark:bg-green-900/40 dark:text-green-300">
              Waste and property management system
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
              Collect garbage.
              <br />
              <span className="text-green-600 dark:text-green-400">Get paid. Stay organised.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-gray-600 sm:text-lg dark:text-white/60">
              {BRAND} helps you manage your buildings and customers, receive M-Pesa payments automatically and withdraw
              your earnings, all from one simple dashboard.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button type="button" onClick={onRegister} className={primary + " w-full sm:w-auto"}>
                Register today <MdArrowForward aria-hidden="true" />
              </button>
              <a href={PHONE_LINK} className={secondary + " w-full sm:w-auto"}>
                <MdPhone aria-hidden="true" /> Call {PHONE_DISPLAY}
              </a>

              <a href="/market/buyers" className={secondary + " w-full sm:w-auto"}>
  Recycler or buyer? List your business
</a>
            </div>
            <p className="mt-4 text-sm text-gray-500 dark:text-white/50">
              Free to join. We only earn {FEE_PERCENT}% when you get paid.
            </p>
          </div>

          {/* Dashboard preview */}
          <div className="relative mx-auto mt-14 max-w-5xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl shadow-green-900/10 dark:border-white/10 dark:bg-gray-900">
            <div className="flex items-center gap-1.5 border-b border-gray-200 bg-gray-50 px-4 py-3 dark:border-white/10 dark:bg-white/5">
              <span className="h-2.5 w-2.5 rounded-full bg-gray-300 dark:bg-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-gray-300 dark:bg-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-gray-300 dark:bg-white/20" />
            </div>
            <img
              src="/dashboard-preview.png"
              alt={`${BRAND} dashboard showing revenue, charts and payments`}
              className="block w-full"
            />
          </div>
        </section>

        {/* Features */}
        <section id="features" className="bg-gray-50 px-5 py-20 dark:bg-white/[0.03]">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Everything in one place</h2>
              <p className="mt-3 text-gray-600 dark:text-white/60">
                Simple tools to run your collection business without paperwork or guesswork.
              </p>
            </div>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ Icon, title, text }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-gray-900"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-2xl text-green-700 dark:bg-green-900/40 dark:text-green-300">
                    <Icon aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-white/60">{text}</p>
                </div>
              ))}

              {/* Property management teaser */}
              <div className="rounded-2xl border border-dashed border-green-400 bg-green-50 p-6 dark:border-green-500/40 dark:bg-green-900/10 sm:col-span-2 lg:col-span-3">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-600 text-2xl text-white dark:bg-green-500 dark:text-gray-950">
                    <MdHomeWork aria-hidden="true" />
                  </span>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-semibold">Property management</h3>
                      <span className="rounded-full bg-green-600 px-2.5 py-0.5 text-xs font-semibold text-white dark:bg-green-500 dark:text-gray-950">
                        Coming soon
                      </span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-white/60">
                      Units, tenants and rent collection on the same simple system. Tell us what you need and we will
                      build it with you.
                    </p>
                  </div>
                  <a href={PHONE_LINK} className={secondary + " shrink-0"}>
                    Talk to us
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="px-5 py-20">
          <div className="mx-auto max-w-5xl">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Start in three steps</h2>
            </div>
            <ol className="mt-12 grid gap-6 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.title} className="relative rounded-2xl border border-gray-200 p-6 dark:border-white/10">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-green-600 text-sm font-bold text-white dark:bg-green-500 dark:text-gray-950">
                    {i + 1}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-white/60">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="bg-gray-50 px-5 py-20 dark:bg-white/[0.03]">
          <div className="mx-auto max-w-5xl">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Simple pricing</h2>
              <p className="mt-3 text-gray-600 dark:text-white/60">
                You only pay when you get paid. No monthly bills, no surprises.
              </p>
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-2">
              {/* The offer */}
              <div className="rounded-2xl border border-green-400 bg-white p-8 shadow-sm dark:border-green-500/40 dark:bg-gray-900">
                <p className="text-sm font-semibold text-green-700 dark:text-green-400">Pay as you earn</p>
                <div className="mt-3 flex items-end gap-2">
                  <span className="text-6xl font-bold tracking-tight">{FEE_PERCENT}%</span>
                  <span className="pb-2 text-gray-600 dark:text-white/60">of the money you collect</span>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-gray-600 dark:text-white/60">
                  For every payment your customers make through {BRAND}, we keep {FEE_PERCENT}% and the rest goes
                  straight to your wallet. If nobody pays, you pay nothing.
                </p>
                <ul className="mt-6 space-y-2.5 text-sm">
                  {PRICING_POINTS.map((t) => (
                    <li key={t} className="flex items-center gap-2">
                      <MdCheckCircle
                        aria-hidden="true"
                        className="shrink-0 text-lg text-green-600 dark:text-green-400"
                      />
                      {t}
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={onRegister} className={primary + " mt-8 w-full"}>
                  Register for free <MdArrowForward aria-hidden="true" />
                </button>
              </div>

              {/* Worked example */}
              <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-gray-900">
                <h3 className="text-lg font-semibold">What it looks like</h3>
                <p className="mt-1 text-sm text-gray-600 dark:text-white/60">
                  Example of what you keep from a month of collections.
                </p>
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-gray-200 text-gray-500 dark:border-white/10 dark:text-white/50">
                        <th className="py-2 pr-4 font-medium">Customers paid</th>
                        <th className="py-2 pr-4 font-medium">Our {FEE_PERCENT}%</th>
                        <th className="py-2 font-medium">You keep</th>
                      </tr>
                    </thead>
                    <tbody>
                      {PRICING_EXAMPLES.map(({ collected }) => (
                        <tr key={collected} className="border-b border-gray-100 last:border-0 dark:border-white/5">
                          <td className="py-3 pr-4 whitespace-nowrap">{kes(collected)}</td>
                          <td className="py-3 pr-4 whitespace-nowrap text-gray-600 dark:text-white/60">
                            {kes((collected * FEE_PERCENT) / 100)}
                          </td>
                          <td className="py-3 whitespace-nowrap font-semibold text-green-700 dark:text-green-400">
                            {kes(collected - (collected * FEE_PERCENT) / 100)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-5 text-xs leading-relaxed text-gray-500 dark:text-white/50">
                  Simple rule: for every KES 100 a customer pays, KES {100 - FEE_PERCENT} is yours and KES {FEE_PERCENT}{" "}
                  covers the system, SMS receipts and support.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Call to action + contact */}
        <section id="contact" className="px-5 py-20">
          <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-gradient-to-br from-green-600 via-green-700 to-emerald-900 px-6 py-14 text-center text-white sm:px-12">
            <div
              aria-hidden="true"
              className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-green-300/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-24 -left-12 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl"
            />
            <div className="relative">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Register today to start managing</h2>
              <p className="mx-auto mt-3 max-w-xl text-green-100/80">
                Set up your company in minutes. Questions? Call or message us and we will help you get started.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={onRegister}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-green-800 shadow-lg transition hover:bg-green-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/40 sm:w-auto"
                >
                  Create your account <MdArrowForward aria-hidden="true" />
                </button>
                <a
                  href={PHONE_LINK}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/40 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10 sm:w-auto"
                >
                  <MdPhone aria-hidden="true" /> {PHONE_DISPLAY}
                </a>
                <a
                  href={WHATSAPP_LINK}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/40 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10 sm:w-auto"
                >
                  <FaWhatsapp aria-hidden="true" /> WhatsApp
                </a>


                <a href="/market/buyers" className="font-medium transition hover:text-green-600 dark:hover:text-green-400">
  Buyer login
</a>
              </div>

              <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-green-100/90">
                {["Quick setup", "Automatic payment records", "Reports for your accountant"].map((t) => (
                  <li key={t} className="inline-flex items-center gap-1.5">
                    <MdCheckCircle aria-hidden="true" /> {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-100 px-5 py-8 dark:border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-sm text-gray-500 sm:flex-row dark:text-white/50">
          <p>
            © {new Date().getFullYear()} {BRAND}. Cleaner neighbourhoods, simpler collections.
          </p>
          <a href={PHONE_LINK} className="font-medium transition hover:text-green-600 dark:hover:text-green-400">
            {PHONE_DISPLAY}
          </a>
        </div>
      </footer>
    </div>
  );
}





