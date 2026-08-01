import { NextResponse } from "next/server";
import { getSql, ensureSchema } from "@/lib/db";
import { FRIENDS } from "@/lib/friends";

export async function GET() {
  try {
    await ensureSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT id, description, amount, paid_by, participants, created_at
      FROM expenses
      ORDER BY created_at DESC, id DESC
    `;
    return NextResponse.json(rows);
  } catch (err) {
    console.error("GET /api/expenses failed:", err);
    return NextResponse.json(
      { error: "Could not load expenses. Check the server logs / DATABASE_URL." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await ensureSchema();

    const body = await request.json();
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const amount = Number(body.amount);
    const paidBy = body.paid_by;
    const participants = Array.isArray(body.participants) ? body.participants : [];

    if (!description) {
      return NextResponse.json({ error: "Description is required." }, { status: 400 });
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: "Amount must be a positive number." }, { status: 400 });
    }
    if (!FRIENDS.includes(paidBy)) {
      return NextResponse.json({ error: "Pick who paid from the list." }, { status: 400 });
    }
    if (participants.length === 0 || !participants.every((p) => FRIENDS.includes(p))) {
      return NextResponse.json(
        { error: "Pick at least one person to split this with." },
        { status: 400 }
      );
    }

    const sql = getSql();
    const [row] = await sql`
      INSERT INTO expenses (description, amount, paid_by, participants)
      VALUES (${description}, ${amount}, ${paidBy}, ${sql.array(participants)})
      RETURNING id, description, amount, paid_by, participants, created_at
    `;

    return NextResponse.json(row, { status: 201 });
  } catch (err) {
    console.error("POST /api/expenses failed:", err);
    return NextResponse.json(
      { error: "Could not save the expense. Check the server logs / DATABASE_URL." },
      { status: 500 }
    );
  }
}
