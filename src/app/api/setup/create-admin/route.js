import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export async function POST(req) {
  try {
    await connectDB();

    // ตรวจสอบว่ามี admin อยู่แล้วหรือไม่
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      return NextResponse.json({ 
        message: "Admin account already exists",
        email: existingAdmin.email 
      }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash('admin123456', 10);

    const admin = new User({
      name: 'Admin',
      email: 'admin@aircon-shop.com',
      password: hashedPassword,
      phone: '0800000000',
      role: 'admin'
    });

    await admin.save();

    return NextResponse.json({
      success: true,
      message: 'Admin account created successfully!',
      credentials: {
        email: 'admin@aircon-shop.com',
        password: 'admin123456'
      }
    }, { status: 201 });

  } catch (error) {
    console.error("Setup Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
