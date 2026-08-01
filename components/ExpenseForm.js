"use client";

import { useState } from "react";
import { FRIENDS, FRIEND_COLORS } from "@/lib/friends";

const emptyParticipants = () => Object.fromEntries(FRIENDS.map((f) => [f, true]));

export default function ExpenseForm({ onAdd }) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState(FRIENDS[0]);
  const [participants, setParticipants] = useState(emptyParticipants);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const toggleParticipant = (name) => {
    setParticipants((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const selectedParticipants = FRIENDS.filter((f) => participants[f]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!description.trim()) {
      setError("Add a short description, jaise 'Hotel booking' ya 'Dinner'.");
      return;
    }
    const amt = Number(amount);
    if (!amt || amt <= 0) {
      setError("Amount 0 se zyada hona chahiye.");
      return;
    }
    if (selectedParticipants.length === 0) {
      setError("Kam se kam ek person select karo jisme split ho raha hai.");
      return;
    }

    setSubmitting(true);
    const result = await onAdd({
      description: description.trim(),
      amount: amt,
      paid_by: paidBy,
      participants: selectedParticipants,
    });
    setSubmitting(false);

    if (result?.error) {
      setError(result.error);
      return;
    }

    setDescription("");
    setAmount("");
    setParticipants(emptyParticipants());
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="ticket-card p-4 sm:p-5 flex flex-col gap-4"
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor="description" className="text-xs font-medium uppercase tracking-wide text-ink/60">
          Description
        </label>
        <input
          id="description"
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g. Hotel, Cab, Dinner"
          className="rounded-lg border border-ink/10 bg-paper px-3 py-2.5 text-[15px] outline-none focus:border-teal"
          maxLength={120}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="amount" className="text-xs font-medium uppercase tracking-wide text-ink/60">
            Amount
          </label>
          <div className="flex items-center rounded-lg border border-ink/10 bg-paper px-3 focus-within:border-teal">
            <span className="font-mono text-sm text-ink/50">₹</span>
            <input
              id="amount"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full bg-transparent py-2.5 pl-2 font-mono text-[15px] outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="paidBy" className="text-xs font-medium uppercase tracking-wide text-ink/60">
            Paid by
          </label>
          <select
            id="paidBy"
            value={paidBy}
            onChange={(e) => setPaidBy(e.target.value)}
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
        <span className="text-xs font-medium uppercase tracking-wide text-ink/60">
          Split between
        </span>
        <div className="flex flex-wrap gap-2">
          {FRIENDS.map((name) => {
            const active = participants[name];
            const colors = FRIEND_COLORS[name];
            return (
              <button
                type="button"
                key={name}
                onClick={() => toggleParticipant(name)}
                aria-pressed={active}
                className="rounded-full border px-3 py-1.5 text-sm font-medium transition-colors"
                style={
                  active
                    ? { backgroundColor: colors.soft, borderColor: colors.bg, color: colors.text }
                    : { backgroundColor: "transparent", borderColor: "rgba(18,49,44,0.15)", color: "rgba(18,49,44,0.4)" }
                }
              >
                {name}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <p className="rounded-lg bg-coral-soft px-3 py-2 text-sm text-coral" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="mt-1 rounded-lg bg-ink py-2.5 font-display text-[15px] font-semibold text-paper transition-opacity active:opacity-80 disabled:opacity-50"
      >
        {submitting ? "Adding…" : "Add expense"}
      </button>
    </form>
  );
}
