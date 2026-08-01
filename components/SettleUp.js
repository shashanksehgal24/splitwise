"use client";

import { FRIENDS, FRIEND_COLORS } from "@/lib/friends";
import { computeBalances, simplifyDebts, totalSpend } from "@/lib/split";
import { formatMoney } from "@/lib/format";

export default function SettleUp({ expenses }) {
  const balances = computeBalances(expenses, FRIENDS);
  const transactions = simplifyDebts(balances);
  const total = totalSpend(expenses);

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
          Who pays whom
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
                <span className="ticket-stub pl-4 font-mono text-[15px] font-semibold text-ink">
                  {formatMoney(t.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
