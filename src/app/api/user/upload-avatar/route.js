import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

export async function POST(req) {
    try {
        const formData = await req.formData();
        const file = formData.get("file");
        const userId = formData.get("userId");

        if (!file || !userId) {
            return NextResponse.json({ error: "ข้อมูลไม่ครบถ้วน" }, { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // สร้างชื่อไฟล์ที่ไม่ซ้ำ
        const timestamp = Date.now();
        const filename = `avatar_${userId}_${timestamp}.${file.name.split('.').pop()}`;

        // สร้างโฟลเดอร์ uploads ถ้ายังไม่มี
        const uploadDir = join(process.cwd(), 'public', 'uploads');
        if (!existsSync(uploadDir)) {
            await mkdir(uploadDir, { recursive: true });
        }

        // บันทึกไฟล์
        const filepath = join(uploadDir, filename);
        await writeFile(filepath, buffer);

        // ส่งกลับ URL ของรูปภาพ
        const imageUrl = `/uploads/${filename}`;

        await connectDB();
        await User.findByIdAndUpdate(userId, { avatar: imageUrl });

        return NextResponse.json({
            success: true,
            url: imageUrl,
            message: "อัปโหลดรูปโปรไฟล์สำเร็จ"
        });

    } catch (error) {
        console.error("Server Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}