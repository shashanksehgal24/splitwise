import { NextResponse } from "next/server";
import { getSql, ensureSchema } from "@/lib/db";

export async function DELETE(request, { params }) {
  try {
    await ensureSchema();
    const { id } = await params;
    const numericId = Number(id);

    if (!Number.isInteger(numericId)) {
      return NextResponse.json({ error: "Invalid payment id." }, { status: 400 });
    }

    const sql = getSql();
    const deleted = await sql`
      DELETE FROM settlements WHERE id = ${numericId} RETURNING id
    `;

    if (deleted.length === 0) {
      return NextResponse.json({ error: "Payment not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, id: numericId });
  } catch (err) {
    console.error("DELETE /api/settlements/[id] failed:", err);
    return NextResponse.json(
      { error: "Could not remove the payment. Check the server logs / DATABASE_URL." },
      { status: 500 }
    );
  }
}
