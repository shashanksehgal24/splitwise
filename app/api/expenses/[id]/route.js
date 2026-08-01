import { NextResponse } from "next/server";
import { getSql, ensureSchema } from "@/lib/db";

export async function DELETE(request, { params }) {
  try {
    await ensureSchema();
    const { id } = await params;
    const numericId = Number(id);

    if (!Number.isInteger(numericId)) {
      return NextResponse.json({ error: "Invalid expense id." }, { status: 400 });
    }

    const sql = getSql();
    const deleted = await sql`
      DELETE FROM expenses WHERE id = ${numericId} RETURNING id
    `;

    if (deleted.length === 0) {
      return NextResponse.json({ error: "Expense not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, id: numericId });
  } catch (err) {
    console.error("DELETE /api/expenses/[id] failed:", err);
    return NextResponse.json(
      { error: "Could not delete the expense. Check the server logs / DATABASE_URL." },
      { status: 500 }
    );
  }
}
