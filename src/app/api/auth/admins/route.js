import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export async function GET() {
  try {
    await connectDB();
    const admins = await User.find({ role: 'admin' }).select('-password').sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: admins });
  } catch (error) {
    console.error('Admins API Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const { email, password } = await request.json();
    
    const existingAdmin = await User.findOne({ email });
    if (existingAdmin) {
      return NextResponse.json({ success: false, error: "อีเมลนี้มีในระบบแล้ว" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const admin = new User({
      name: email.split('@')[0],
      email,
      password: hashedPassword,
      role: 'admin',
    });
    
    await admin.save();
    return NextResponse.json({ success: true, data: admin }, { status: 201 });
  } catch (error) {
    console.error('Admins API Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    
    const admin = await User.findByIdAndDelete(id);
    
    if (!admin) {
      return NextResponse.json({ success: false, error: "Admin not found" }, { status: 404 });
    }
    
    return NextResponse.json({ success: true, message: "Admin deleted" });
  } catch (error) {
    console.error('Admins API Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const queryId = searchParams.get("id");
    const body = await request.json();
    const { id: bodyId, email, password } = body;
    const id = queryId || bodyId;

    const updateData = {};
    if (email) updateData.email = email;
    if (password && password.trim() !== "") {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const admin = await User.findByIdAndUpdate(id, updateData, { new: true }).select('-password');

    if (!admin) {
      return NextResponse.json({ success: false, error: "Admin not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: admin });
  } catch (error) {
    console.error('Admins API Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
