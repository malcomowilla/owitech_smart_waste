import { useEffect, useRef, useState } from "react";
import { MdClose } from "react-icons/md";

const KEY = "takacollect-guide-v1";
export const tourSeen = () => {
  try { return !!window.localStorage.getItem(KEY); } catch { return false; }
};
export const markTourSeen = () => {
  try { window.localStorage.setItem(KEY, "1"); } catch { /* private mode, ignore */ }
};

// Steps that point at a tab or feature this account does not have are dropped automatically.
export function buildSteps(config, tabKeys) {
  const fee = `KSh ${Math.round(config.monthlyFee || 200)}`;
  const steps = [
    {
      title: "Welcome to TakaCollect",
      text: "This quick tour shows you where everything is. It takes about a minute and you can skip it at any time.",
    },
    {
      tab: "overview", target: "wallet-card", title: "Your wallet",
      text: "Money customers pay through the M-Pesa paybill lands here, minus the 3% platform fee. Cash you record yourself is not added to the wallet, because it never went through the paybill.",
    },
    {
      tab: "buildings", target: "add-building", title: "1. Add your buildings",
      text: "Start here. Add each building or estate you collect garbage from.",
    },
    {
      tab: "customers", target: "add-customer", title: "2. Add your customers",
      text: `Every customer gets their own payment code, like TK1001. They pay by M-Pesa: Paybill ${config.paybill}, with their code as the account number. Payments appear in the app automatically.`,
    },
    {
      tab: "customers", title: "Customer paid cash?",
      text: `Press "Cash paid" on their card. It counts toward their monthly fee (${fee} by default) and shows in reports as cash. It is not added to your wallet.`,
    },
    {
      tab: "invoices", target: "generate-invoices", title: "Monthly invoices",
      text: "Create this month's invoices for all your customers in one tap. Open any invoice to print it or save it as a PDF.",
    },
    {
      tab: "bags", target: "tab-bags", title: "Bags",
      text: "Track your bag stock: bags bought, bags given to customers and bags returned. Bags do not change what a customer pays.",
    },
    {
      tab: "schedule", target: "tab-schedule", title: "Collection schedule",
      text: "Choose which days each building is collected, then mark today's pickups as done or missed.",
    },
    {
      tab: "wallet", target: "tab-wallet", title: "Withdraw your earnings",
      text: "Withdraw your wallet balance to your registered M-Pesa number. You confirm with your password, and one withdrawal is processed at a time.",
    },
    {
      tab: "reports", target: "tab-reports", title: "Reports",
      text: "Daily, monthly and yearly revenue, income per building, and CSV downloads you can open in Excel.",
    },
    {
      tab: "accounting", target: "tab-accounting", title: "Accounting books",
      text: "Income statement, balance sheet, trial balance and ledger, ready to send to your accountant. Record costs like fuel and wages under Expenses so your profit is correct.",
    },
    {
      title: "You're all set",
      text: "You can open this guide again any time with the Guide button at the top of the page.",
    },
  ];
  return steps.filter((s) => !s.tab || tabKeys.includes(s.tab));
}

const PAD = 8;

// Finds the element marked data-tour="..." and keeps its position up to date.
// The element may not exist yet (the tab is still switching), so it retries for about 2 seconds.
function useTargetRect(target) {
  const [rect, setRect] = useState(null);

  useEffect(() => {
    setRect(null);
    if (!target) return undefined;

    const selector = `[data-tour="${target}"]`;
    let timer;
    let tries = 0;

    const measure = () => {
      const el = document.querySelector(selector);
      if (!el) return;
      const r = el.getBoundingClientRect();
      setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
    };
    const find = () => {
      const el = document.querySelector(selector);
      if (el) {
        el.scrollIntoView({ block: "center", inline: "center" });
        measure();
      } else if (tries++ < 20) {
        timer = setTimeout(find, 100);
      }
    };

    find();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [target]);

  return rect;
}

export default function GuideTour({ steps, onStep, onClose }) {
  const [i, setI] = useState(0);
  const step = steps[i];
  const last = i === steps.length - 1;
  const rect = useTargetRect(step.target);

  const onStepRef = useRef(onStep);
  onStepRef.current = onStep;
  useEffect(() => {
    onStepRef.current?.(steps[i]);
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps

  const next = () => (last ? onClose() : setI(i + 1));
  const back = () => i > 0 && setI(i - 1);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // keep the card out of the way of the highlighted element
  const targetInTopHalf = rect && rect.top + rect.height / 2 < window.innerHeight / 2;
  const position = rect ? (targetInTopHalf ? "bottom-4" : "top-4") : "top-1/2 -translate-y-1/2";

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="App guide">
      {/* blocks clicks on the page while the tour is open */}
      <div className="fixed inset-0" />

      {rect ? (
        <div
          className="pointer-events-none fixed rounded-xl ring-2 ring-green-400 transition-all duration-200"
          style={{
            top: rect.top - PAD, left: rect.left - PAD,
            width: rect.width + PAD * 2, height: rect.height + PAD * 2,
            boxShadow: "0 0 0 9999px rgba(0,0,0,0.6)",
          }}
        />
      ) : (
        <div className="pointer-events-none fixed inset-0 bg-black/60" />
      )}

      <div
        className={
          "fixed left-1/2 w-[min(92vw,26rem)] -translate-x-1/2 rounded-2xl bg-white p-5 shadow-2xl dark:bg-gray-800 " + position
        }
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close guide"
          className="absolute right-3 top-3 rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          <MdClose />
        </button>

        <p className="text-xs font-semibold text-green-700 dark:text-green-400">
          Step {i + 1} of {steps.length}
        </p>
        <h3 className="mt-1 pr-6 text-lg font-bold text-gray-900 dark:text-white">{step.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">{step.text}</p>

        <div className="mt-4 flex items-center justify-center gap-1.5" aria-hidden="true">
          {steps.map((_, n) => (
            <span
              key={n}
              className={"h-1.5 rounded-full transition-all " + (n === i ? "w-5 bg-green-600" : "w-1.5 bg-gray-300 dark:bg-gray-600")}
            />
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          {last ? (
            <span />
          ) : (
            <button type="button" onClick={onClose} className="cursor-pointer rounded-lg px-2 py-2 text-sm font-semibold text-gray-500 hover:text-gray-800 dark:hover:text-gray-200">
              Skip tour
            </button>
          )}
          <div className="flex gap-2">
            {i > 0 && (
              <button type="button" onClick={back} className="cursor-pointer rounded-xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700">
                Back
              </button>
            )}
            <button type="button" onClick={next} className="cursor-pointer rounded-xl
             bg-green-600 px-5 py-2 text-sm font-semibold text-white hover:bg-green-700">
              {last ? "Done" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}