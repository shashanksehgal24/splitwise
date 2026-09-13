"use client";

import { useRef, useState } from "react";
import { FRIENDS, FRIEND_COLORS } from "@/lib/friends";
import { computeBalances, simplifyDebts, totalSpend } from "@/lib/split";
import { formatMoney, formatDate } from "@/lib/format";

export default function SettleUp({ expenses, settlements, onRecordPayment, onDeletePayment }) {
  const balances = computeBalances(expenses, FRIENDS, settlements);
  const transactions = simplifyDebts(balances);
  const total = totalSpend(expenses);

  const formRef = useRef(null);
  const [formFrom, setFormFrom] = useState(FRIENDS[0]);
  const [formTo, setFormTo] = useState(FRIENDS[1]);
  const [formAmount, setFormAmount] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [confirmingId, setConfirmingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  function prefillFrom(t) {
    setFormFrom(t.from);
    setFormTo(t.to);
    setFormAmount(String(t.amount));
    setFormError("");
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");

    if (formFrom === formTo) {
      setFormError("Payer aur receiver alag-alag hone chahiye.");
      return;
    }
    const amt = Number(formAmount);
    if (!amt || amt <= 0) {
      setFormError("Amount 0 se zyada hona chahiye.");
      return;
    }

    setSubmitting(true);
    const result = await onRecordPayment({ paid_by: formFrom, paid_to: formTo, amount: amt });
    setSubmitting(false);

    if (result?.error) {
      setFormError(result.error);
      return;
    }
    setFormAmount("");
  }

  async function handleConfirmDelete(id) {
    setDeletingId(id);
    await onDeletePayment(id);
    setDeletingId(null);
    setConfirmingId(null);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="ticket-card p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-ink/55">
          Total trip spend
        </p>
        <p className="mt-1 font-mono text-2xl font-bold text-ink">
          {formatMoney(total)}
        </p>
      </div>

      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink/55">
          Balances
        </p>
        <div className="grid grid-cols-2 gap-3">
          {FRIENDS.map((name) => {
            const balance = balances[name] ?? 0;
            const colors = FRIEND_COLORS[name];
            const isOwed = balance >= 0.01;
            const isOwing = balance <= -0.01;
            return (
              <div key={name} className="ticket-card flex items-center gap-3 p-3.5">
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-sm font-semibold"
                  style={{ backgroundColor: colors.soft, color: colors.text }}
                >
                  {name[0]}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{name}</p>
                  <p
                    className="font-mono text-[13px] font-semibold"
                    style={{ color: isOwing ? "var(--color-coral)" : "var(--color-teal)" }}
                  >
                    {isOwed && `gets ${formatMoney(balance)}`}
                    {isOwing && `owes ${formatMoney(-balance)}`}
                    {!isOwed && !isOwing && "settled"}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink/55">
          Still to settle
        </p>
        {transactions.length === 0 ? (
          <div className="ticket-card flex flex-col items-center gap-1 px-4 py-8 text-center">
            <span className="text-2xl">🎉</span>
            <p className="font-display text-[15px] font-semibold text-ink">
              All settled up
            </p>
            <p className="max-w-[26ch] text-sm text-ink/55">
              Koi bhi kisi ko kuch nahi deta right now.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {transactions.map((t, i) => (
              <li
                key={`${t.from}-${t.to}-${i}`}
                className="ticket-card flex items-center justify-between p-4"
              >
                <div className="flex items-center gap-2 text-[15px] font-medium">
                  <span style={{ color: FRIEND_COLORS[t.from]?.bg }}>{t.from}</span>
                  <span className="text-ink/30">&rarr;</span>
                  <span style={{ color: FRIEND_COLORS[t.to]?.bg }}>{t.to}</span>
                </div>
                <div className="ticket-stub flex shrink-0 items-center gap-3 pl-4">
                  <span className="font-mono text-[15px] font-semibold text-ink">
                    {formatMoney(t.amount)}
                  </span>
                  <button
                    onClick={() => prefillFrom(t)}
                    className="rounded-full bg-teal-soft px-2.5 py-1 text-xs font-semibold text-teal"
                  >
                    Settle
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div ref={formRef} className="ticket-card flex flex-col gap-4 p-4 sm:p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-ink/60">
          Record a payment
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="paidBy" className="text-xs text-ink/55">
                Who paid
              </label>
              <select
                id="paidBy"
                value={formFrom}
                onChange={(e) => setFormFrom(e.target.value)}
                className="rounded-lg border border-ink/10 bg-paper px-3 py-2.5 text-[15px] outline-none focus:border-teal"
              >
                {FRIENDS.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="paidTo" className="text-xs text-ink/55">
                Paid to
              </label>
              <select
                id="paidTo"
                value={formTo}
                onChange={(e) => setFormTo(e.target.value)}
                className="rounded-lg border border-ink/10 bg-paper px-3 py-2.5 text-[15px] outline-none focus:border-teal"
              >
                {FRIENDS.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="paymentAmount" className="text-xs text-ink/55">
              Amount paid
            </label>
            <div className="flex items-center rounded-lg border border-ink/10 bg-paper px-3 focus-within:border-teal">
              <span className="font-mono text-sm text-ink/50">₹</span>
              <input
                id="paymentAmount"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                value={formAmount}
                onChange={(e) => setFormAmount(e.target.value)}
                placeholder="0.00"
                className="w-full bg-transparent py-2.5 pl-2 font-mono text-[15px] outline-none"
              />
            </div>
            <p className="text-[11px] text-ink/40">
              Full ya partial dono chalega — jitna actually paid hua utna hi daalo.
            </p>
          </div>

          {formError && (
            <p className="rounded-lg bg-coral-soft px-3 py-2 text-sm text-coral" role="alert">
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-ink py-2.5 font-display text-[15px] font-semibold text-paper transition-opacity active:opacity-80 disabled:opacity-50"
          >
            {submitting ? "Saving…" : "Record payment"}
          </button>
        </form>
      </div>

      {settlements.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink/55">
            Payment history
          </p>
          <ul className="flex flex-col gap-3">
            {settlements.map((s) => {
              const isConfirming = confirmingId === s.id;
              const isDeleting = deletingId === s.id;
              return (
                <li key={s.id} className="ticket-card flex items-center justify-between p-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <span style={{ color: FRIEND_COLORS[s.paid_by]?.bg }}>{s.paid_by}</span>
                      <span className="text-ink/30">&rarr;</span>
                      <span style={{ color: FRIEND_COLORS[s.paid_to]?.bg }}>{s.paid_to}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-ink/35">{formatDate(s.created_at)}</p>
                  </div>
                  <div className="ticket-stub flex shrink-0 flex-col items-end gap-2 pl-4">
                    <span className="font-mono text-[15px] font-semibold text-ink">
                      {formatMoney(s.amount)}
                    </span>
                    {isConfirming ? (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleConfirmDelete(s.id)}
                          disabled={isDeleting}
                          className="text-xs font-semibold text-coral disabled:opacity-50"
                        >
                          {isDeleting ? "Removing…" : "Confirm"}
                        </button>
                        <button
                          onClick={() => setConfirmingId(null)}
                          disabled={isDeleting}
                          className="text-xs text-ink/40"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmingId(s.id)}
                        className="text-xs text-ink/40 transition-colors hover:text-coral"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
