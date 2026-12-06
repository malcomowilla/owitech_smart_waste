import { useEffect } from "react";
import { ksh } from "./ui";

// prints only the invoice sheet (browser print dialog, "Save as PDF" works there too)
const PRINT_CSS = `@media print {
  body * { visibility: hidden !important; }
  #invoice-print, #invoice-print * { visibility: visible !important; }
  #invoice-print { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none !important; }
}`;

const STATUS_TEXT = { paid: "PAID", partial: "PARTIALLY PAID", unpaid: "UNPAID" };

export default function InvoiceView({ invoice: inv, config, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 p-4" onClick={onClose}>
      <style>{PRINT_CSS}</style>
      <div className="mx-auto my-4 max-w-xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex gap-2">
          <button
            onClick={() => window.print()}
            className="flex-1 cursor-pointer rounded-xl bg-green-600 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
          >
            Print / Save as PDF
          </button>
          <button
            onClick={onClose}
            className="flex-1 cursor-pointer rounded-xl bg-white py-2.5 text-sm font-semibold text-gray-800 hover:bg-gray-100"
          >
            Close
          </button>
        </div>

        <div id="invoice-print" className="rounded-2xl bg-white p-6 font-sans text-gray-900 shadow-xl sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xl font-bold">{config.company}</p>
              <p className="text-sm text-gray-600">Garbage collection services</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold tracking-wide">INVOICE</p>
              <p className="text-sm font-semibold text-gray-700">{inv.number}</p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs font-semibold uppercase text-gray-500">Billed to</p>
              <p className="font-semibold">{inv.customer}</p>
              <p>
                {inv.building ? `${inv.building}, ` : ""}Unit {inv.unit}
              </p>
              {inv.customerPhone && <p>{inv.customerPhone}</p>}
              <p className="text-gray-600">Account {inv.accountCode}</p>
            </div>
            <div className="text-right">
              <p>
                <span className="text-gray-500">Issued:</span> {inv.issuedOn}
              </p>
              <p>
                <span className="text-gray-500">Due:</span> {inv.dueOn}
              </p>
              <p>
                <span className="text-gray-500">Period:</span> {inv.periodLabel}
              </p>
              <p className="mt-1 font-bold">{STATUS_TEXT[inv.status]}</p>
            </div>
          </div>

          <table className="mt-6 w-full text-sm">
            <thead>
              <tr className="border-b border-gray-300 text-left text-xs uppercase text-gray-500">
                <th className="py-2 font-semibold">Description</th>
                <th className="py-2 text-right font-semibold">Qty</th>
                <th className="py-2 text-right font-semibold">Unit price</th>
                <th className="py-2 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-200">
                <td className="py-3">Bag pack(s) and garbage collection, {inv.periodLabel}</td>
                <td className="py-3 text-right tabular-nums">{inv.packs}</td>
                <td className="py-3 text-right tabular-nums">{ksh(inv.unitPrice)}</td>
                <td className="py-3 text-right tabular-nums">{ksh(inv.total)}</td>
              </tr>
            </tbody>
          </table>

          <div className="mt-4 ml-auto w-56 space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Total</span>
              <span className="tabular-nums">{ksh(inv.total)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Paid</span>
              <span className="tabular-nums">{ksh(inv.paid)}</span>
            </div>
            <div className="flex justify-between border-t border-gray-300 pt-1 text-base font-bold">
              <span>Balance due</span>
              <span className="tabular-nums">{ksh(inv.balance)}</span>
            </div>
          </div>

          <div className="mt-8 rounded-xl bg-gray-100 p-4 text-sm">
            <p className="font-semibold">How to pay</p>
            <p>
              M-Pesa → Lipa na M-Pesa → Paybill <b>{config.paybill}</b> → Account number <b>{inv.accountCode}</b>
            </p>
          </div>

          <p className="mt-6 text-center text-xs text-gray-500">Thank you for keeping your neighbourhood clean.</p>
        </div>
      </div>
    </div>
  );
}