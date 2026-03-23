import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const [rows] = await db.query(
      "SELECT * FROM contact_messages WHERE email = ? ORDER BY created_at DESC", 
      [email]
    );
    
    return NextResponse.json(rows);
  } catch (error) {
    console.error("Fetch user messages error:", error);
    return NextResponse.json({ error: "ดึงข้อมูลไม่สำเร็จ" }, { status: 500 });
  }
}