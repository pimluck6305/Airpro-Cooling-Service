import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Message from "@/models/Message";

export async function GET() {
  try {
    await connectDB();
    const messages = await Message.find().sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: messages });
  } catch (error) {
    console.error("Fetch messages error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const messages = await Message.find().sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: messages });
  } catch (error) {
    console.error("Fetch messages error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    await connectDB();
    const body = await request.json();
    const { id, status, reply } = body;

    if (!id) return NextResponse.json({ success: false, error: "ID is required" }, { status: 400 });

    const message = await Message.findByIdAndUpdate(
      id,
      { status, $push: { replies: { reply, createdAt: new Date() } } },
      { new: true }
    );

    return NextResponse.json({ success: true, data: message });
  } catch (error) {
    console.error("Update message error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
