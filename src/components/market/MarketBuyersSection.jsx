// src/components/market/MarketBuyersSection.jsx
// Section for the PUBLIC LANDING PAGE. Styled to match your landing page (green, dark-mode aware).
// Put it between the Pricing section and the Contact section.
import { MdArrowForward } from "react-icons/md";
import PricingInfo from "./PricingInfo";

const PORTAL_URL = "/market/buyers";

const btn =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3 text-sm font-semibold text-white " +
  "shadow-lg shadow-green-600/25 transition hover:bg-green-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-green-500/30 " +
  "dark:bg-green-500 dark:text-gray-950 dark:shadow-green-500/20 dark:hover:bg-green-400";

const STEPS = [
  ["Create an account", "Tell us who you are. We call you to verify your business."],
  ["Post your offer", "Material, price, the areas you cover and how to reach you."],
  ["Collectors contact you", "They call or WhatsApp you from the app. You see views and contacts."],
];

export default function MarketBuyersSection() {
  return (
    <section id="buyers" className="px-5 py-20">
      <div className="mx-auto max-w-5xl space-y-12">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mx-auto inline-block rounded-full bg-green-100 px-4 py-1 text-xs font-semibold text-green-800 dark:bg-green-900/40 dark:text-green-300">
            For recyclers, compost makers, equipment sellers and NGOs
          </p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Reach garbage collectors who have waste to sell
          </h2>
          <p className="mt-3 text-gray-600 dark:text-white/60">
            Collectors across Kenya use TakaCollect every day. List what you buy, or what you sell to collectors,
            and they see it inside the app and call or WhatsApp you directly.
          </p>
          <a href={PORTAL_URL} className={btn + " mt-6"}>
            List your service <MdArrowForward aria-hidden="true" />
          </a>
          <p className="mt-3 text-sm text-gray-500 dark:text-white/50">Your first 12 hours are free. No card needed.</p>
        </div>

        <ol className="grid gap-6 md:grid-cols-3">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="rounded-2xl border border-gray-200 p-6 dark:border-white/10">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-green-600 text-sm font-bold text-white dark:bg-green-500 dark:text-gray-950">
                {i + 1}
              </span>
              <h3 className="mt-4 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-white/60">{text}</p>
            </li>
          ))}
        </ol>

        <PricingInfo />

        <div className="text-center">
          <a href={PORTAL_URL} className={btn}>
            Start your free 12 hours <MdArrowForward aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}