// Pure calculation helpers — no I/O, easy to reason about and reuse
// on either the server or the client.

const ROUND = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

/**
 * Given a list of expenses ({ amount, paid_by, participants }), any
 * recorded settlements ({ amount, paid_by, paid_to }), and the fixed
 * group of friends, return each person's net balance.
 * Positive balance = the group owes them money.
 * Negative balance = they owe the group money.
 *
 * A settlement is money that has actually changed hands (someone paying
 * off — fully or partially — what they owed), so it nudges the payer's
 * balance up and the receiver's balance down by the same amount.
 */
export function computeBalances(expenses, friends, settlements = []) {
  const balances = Object.fromEntries(friends.map((f) => [f, 0]));

  for (const exp of expenses) {
    const amount = Number(exp.amount);
    const participants = exp.participants || [];
    if (!participants.length) continue;
    const share = amount / participants.length;

    if (balances[exp.paid_by] === undefined) balances[exp.paid_by] = 0;
    balances[exp.paid_by] += amount;

    for (const p of participants) {
      if (balances[p] === undefined) balances[p] = 0;
      balances[p] -= share;
    }
  }

  for (const s of settlements) {
    const amount = Number(s.amount);
    if (balances[s.paid_by] === undefined) balances[s.paid_by] = 0;
    if (balances[s.paid_to] === undefined) balances[s.paid_to] = 0;
    balances[s.paid_by] += amount;
    balances[s.paid_to] -= amount;
  }

  for (const f of Object.keys(balances)) balances[f] = ROUND(balances[f]);
  return balances;
}

/**
 * Turn a set of net balances into the smallest practical list of
 * "X pays Y ₹amount" transactions using a greedy largest-debtor
 * to largest-creditor match.
 */
export function simplifyDebts(balances) {
  const creditors = [];
  const debtors = [];

  for (const [person, balance] of Object.entries(balances)) {
    if (balance > 0.01) creditors.push({ person, amount: balance });
    else if (balance < -0.01) debtors.push({ person, amount: -balance });
  }

  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  const transactions = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const amount = ROUND(Math.min(debtor.amount, creditor.amount));

    if (amount > 0.01) {
      transactions.push({ from: debtor.person, to: creditor.person, amount });
    }

    debtor.amount = ROUND(debtor.amount - amount);
    creditor.amount = ROUND(creditor.amount - amount);

    if (debtor.amount <= 0.01) i += 1;
    if (creditor.amount <= 0.01) j += 1;
  }

  return transactions;
}

export function totalSpend(expenses) {
  return ROUND(expenses.reduce((sum, e) => sum + Number(e.amount), 0));
}
