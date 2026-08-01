"use client";

import { useState } from "react";
import { FRIEND_COLORS } from "@/lib/friends";
import { formatMoney, formatDate } from "@/lib/format";

export default function ExpenseList({ expenses, onDelete }) {
  const [confirmingId, setConfirmingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  if (expenses.length === 0) {
    return (
      <div className="ticket-card flex flex-col items-center gap-1 px-4 py-10 text-center">
        <span className="text-2xl">🧾</span>
        <p className="font-display text-[15px] font-semibold text-ink">
          No expenses yet
        </p>
        <p className="max-w-[26ch] text-sm text-ink/55">
          Pehla kharcha add karo upar wale form se — yahin dikhega.
        </p>
      </div>
    );
  }

  async function handleConfirmDelete(id) {
    setDeletingId(id);
    await onDelete(id);
    setDeletingId(null);
    setConfirmingId(null);
  }

  return (
    <ul className="flex flex-col gap-3">
      {expenses.map((exp) => {
        const color = FRIEND_COLORS[exp.paid_by]?.bg ?? "#12312C";
        const isConfirming = confirmingId === exp.id;
        const isDeleting = deletingId === exp.id;

        return (
          <li key={exp.id} className="ticket-card overflow-hidden animate-slide-in">
            <div className="flex">
              <div className="w-1.5 shrink-0" style={{ backgroundColor: color }} />
              <div className="flex flex-1 items-stretch justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-medium text-ink">
                    {exp.description}
                  </p>
                  <p className="mt-0.5 text-xs text-ink/55">
                    <span style={{ color }} className="font-medium">
                      {exp.paid_by}
                    </span>{" "}
                    paid &middot; split with {exp.participants.join(", ")}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink/35">
                    {formatDate(exp.created_at)}
                  </p>
                </div>

                <div className="ticket-stub flex shrink-0 flex-col items-end justify-center gap-2 pl-4">
                  <span className="font-mono text-[15px] font-semibold text-ink">
                    {formatMoney(exp.amount)}
                  </span>

                  {isConfirming ? (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleConfirmDelete(exp.id)}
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
                      onClick={() => setConfirmingId(exp.id)}
                      className="text-xs text-ink/40 transition-colors hover:text-coral"
                      aria-label={`Remove ${exp.description}`}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
