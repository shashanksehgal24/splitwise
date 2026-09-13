import { NextResponse } from "next/server";
import { getSql, ensureSchema } from "@/lib/db";
import { FRIENDS } from "@/lib/friends";

export async function GET() {
  try {
    await ensureSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT id, paid_by, paid_to, amount, created_at
      FROM settlements
      ORDER BY created_at DESC, id DESC
    `;
    return NextResponse.json(rows);
  } catch (err) {
    console.error("GET /api/settlements failed:", err);
    return NextResponse.json(
      { error: "Could not load payments. Check the server logs / DATABASE_URL." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await ensureSchema();

    const body = await request.json();
    const amount = Number(body.amount);
    const paidBy = body.paid_by;
    const paidTo = body.paid_to;

    if (!FRIENDS.includes(paidBy) || !FRIENDS.includes(paidTo)) {
      return NextResponse.json({ error: "Pick both people from the list." }, { status: 400 });
    }
    if (paidBy === paidTo) {
      return NextResponse.json(
        { error: "Payer and receiver can't be the same person." },
        { status: 400 }
      );
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: "Amount must be a positive number." }, { status: 400 });
    }

    const sql = getSql();
    const [row] = await sql`
      INSERT INTO settlements (paid_by, paid_to, amount)
      VALUES (${paidBy}, ${paidTo}, ${amount})
      RETURNING id, paid_by, paid_to, amount, created_at
    `;

    return NextResponse.json(row, { status: 201 });
  } catch (err) {
    console.error("POST /api/settlements failed:", err);
    return NextResponse.json(
      { error: "Could not record the payment. Check the server logs / DATABASE_URL." },
      { status: 500 }
    );
  }
}
