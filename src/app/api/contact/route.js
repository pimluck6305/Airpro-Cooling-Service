import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Message from "@/models/Message";

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();
    const { name, phone, email, subject, message } = body;

    if (!name || !phone || !subject || !message) {
      return NextResponse.json({ error: "กรุณากรอกข้อมูลให้ครบถ้วน" }, { status: 400 });
    }
    
    const newMessage = new Message({
      name,
      phone,
      email,
      subject,
      message,
      status: 'new'
    });
    
    await newMessage.save();

    return NextResponse.json({ message: "ส่งข้อความเรียบร้อยแล้ว" }, { status: 201 });
  } catch (error) {
    console.error("Contact API Error:", error);
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการส่งข้อความ" }, { status: 500 });
  }
}