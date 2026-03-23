import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function POST(req) {
  try {
    const { token, newPassword } = await req.json();

    const checkQuery = `
      SELECT id FROM users 
      WHERE reset_token = ? AND reset_token_expires > NOW()
    `;
    const [rows] = await db.query(checkQuery, [token]);

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "ลิงก์นี้ไม่ถูกต้องหรือหมดอายุแล้ว" },
        { status: 400 }
      );
    }

    const userId = rows[0].id;

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const updateQuery = `
      UPDATE users 
      SET password = ?, reset_token = NULL, reset_token_expires = NULL 
      WHERE id = ?
    `;

    await db.query(updateQuery, [hashedPassword, userId]);

    return NextResponse.json({ 
      message: "เปลี่ยนรหัสผ่านสำเร็จ! คุณสามารถเข้าสู่ระบบได้ทันที" 
    });

  } catch (error) {
    console.error("Reset Password Error:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดจากเซิร์ฟเวอร์" },
      { status: 500 }
    );
  }
}