import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export async function POST(req) {
  try {
    await connectDB();

    // ตรวจสอบว่ามี test user อยู่แล้วหรือไม่
    const existingUser = await User.findOne({ email: 'user@aircon-shop.com' });
    if (existingUser) {
      return NextResponse.json({ 
        message: "Test user account already exists",
        email: existingUser.email 
      }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash('user123456', 10);

    const user = new User({
      name: 'Test User',
      email: 'user@aircon-shop.com',
      password: hashedPassword,
      phone: '0900000000',
      role: 'user'
    });

    await user.save();

    return NextResponse.json({
      success: true,
      message: 'Test user account created successfully!',
      credentials: {
        email: 'user@aircon-shop.com',
        password: 'user123456'
      }
    }, { status: 201 });

  } catch (error) {
    console.error("Setup Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
