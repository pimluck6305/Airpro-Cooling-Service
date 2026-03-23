import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req) {
  try {
    const body = await req.json();
    const { userId, promoId } = body;

    if (!userId || !promoId) {
      return NextResponse.json({ error: "Missing data" }, { status: 400 });
    }

    try {
      await db.query(
        "INSERT INTO user_coupons (user_id, promotion_id) VALUES (?, ?)",
        [userId, promoId]
      );

      return NextResponse.json({ message: "Collected successfully", success: true });
    } catch (dbError) {
      if (dbError.code === 'ER_DUP_ENTRY') {
        return NextResponse.json({ message: "คุณเก็บคูปองนี้ไปแล้ว", code: "DUPLICATE" }, { status: 409 });
      }
      throw dbError;
    }

  } catch (error) {
    console.error("Collect Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}