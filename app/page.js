"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import ExpenseForm from "@/components/ExpenseForm";
import ExpenseList from "@/components/ExpenseList";
import SettleUp from "@/components/SettleUp";

export default function Home() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [tab, setTab] = useState("expenses");

  async function loadExpenses() {
    setLoading(true);
    setLoadError("");
    try {
      const res = await fetch("/api/expenses");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not load expenses.");
      setExpenses(json);
    } catch (err) {
      setLoadError(err.message || "Could not load expenses.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadExpenses();
  }, []);

  async function handleAdd(data) {
    try {
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) return { error: json.error || "Something went wrong." };
      setExpenses((prev) => [json, ...prev]);
      return {};
    } catch {
      return { error: "Network error — check your connection and try again." };
    }
  }

  async function handleDelete(id) {
    const previous = expenses;
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    try {
      const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("delete failed");
    } catch {
      setExpenses(previous); // roll back on failure
    }
  }

  return (
    <div className="min-h-dvh">
      <Header />

      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-4 pb-10">
        <div className="flex gap-1 rounded-full bg-ink/5 p-1">
          {[
            { id: "expenses", label: "Expenses" },
            { id: "settle", label: "Settle Up" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 rounded-full py-2 text-sm font-medium transition-colors ${
                tab === t.id ? "bg-ink text-paper" : "text-ink/60"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loadError && (
          <div className="ticket-card flex flex-col items-start gap-2 p-4">
            <p className="text-sm text-coral">{loadError}</p>
            <button
              onClick={loadExpenses}
              className="text-sm font-medium text-teal underline underline-offset-2"
            >
              Retry
            </button>
          </div>
        )}

        {tab === "expenses" && (
          <>
            <ExpenseForm onAdd={handleAdd} />
            {loading ? (
              <p className="py-6 text-center text-sm text-ink/40">Loading…</p>
            ) : (
              <ExpenseList expenses={expenses} onDelete={handleDelete} />
            )}
          </>
        )}

        {tab === "settle" &&
          (loading ? (
            <p className="py-6 text-center text-sm text-ink/40">Loading…</p>
          ) : (
            <SettleUp expenses={expenses} />
          ))}
      </main>
    </div>
  );
}
