import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import nodemailer from "nodemailer";
import crypto from "crypto";

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: "dodo12345dofree@gmail.com", 
        pass: "kilo uwir eehx olau",      
    },
});

export async function POST(req) {
    try {
        const { email } = await req.json();

        const query = "SELECT id FROM users WHERE email = ?";
        const [rows] = await db.query(query, [email]);

        if (rows.length === 0) {
            return NextResponse.json(
                { error: "ไม่พบอีเมลนี้ในระบบ" },
                { status: 404 }
            );
        }

        const resetToken = crypto.randomBytes(32).toString("hex");
        const resetTokenExpires = new Date(Date.now() + 3600000); 

        const updateQuery = `
      UPDATE users 
      SET reset_token = ?, reset_token_expires = ? 
      WHERE email = ?
    `;
        await db.query(updateQuery, [resetToken, resetTokenExpires, email]);

        const resetUrl = `http://localhost:3000/reset-password?token=${resetToken}`;

        const mailOptions = {
            from: '"Airpro Support" <dodo12345dofree@gmail.com>',
            to: email,
            subject: 'รีเซ็ตรหัสผ่าน Airpro',
            html: `
        <div style="font-family: 'Kanit', Arial, sans-serif; padding: 40px; color: #333; background-color: #f4f4f5;">
          <div style="max-width: 500px; margin: 0 auto; background-color: #fff; padding: 30px; border-radius: 16px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
            <h2 style="color: #2563EB; margin-bottom: 20px; text-align: center;">คำขอรีเซ็ตรหัสผ่าน</h2>
            <p style="font-size: 16px; line-height: 1.6; color: #555;">เรียนคุณลูกค้า,</p>
            <p style="font-size: 16px; line-height: 1.6; color: #555;">เราได้รับคำขอให้รีเซ็ตรหัสผ่านสำหรับบัญชี Airpro ของคุณ หากคุณเป็นผู้ส่งคำขอนี้ กรุณาคลิกปุ่มด้านล่างเพื่อตั้งรหัสผ่านใหม่:</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" style="background-color: #2563EB; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">ตั้งรหัสผ่านใหม่</a>
            </div>
            
            <p style="font-size: 14px; color: #999; text-align: center;">ลิงก์นี้จะหมดอายุภายใน 1 ชั่วโมง</p>
            <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
            <p style="font-size: 12px; color: #aaa; text-align: center;">หากคุณไม่ได้ทำการร้องขอ กรุณาเพิกเฉยต่ออีเมลฉบับนี้</p>
          </div>
        </div>
      `,
        };

        await transporter.sendMail(mailOptions);
        console.log(`Reset email sent to: ${email}`);

        return NextResponse.json({
            message: "ส่งลิงก์รีเซ็ตรหัสผ่านไปยังอีเมลเรียบร้อยแล้ว",
            email: email
        });

    } catch (error) {
        console.error("Email Error:", error);
        return NextResponse.json(
            { error: "ระบบส่งอีเมลขัดข้อง กรุณาลองใหม่อีกครั้ง" },
            { status: 500 }
        );
    }
}