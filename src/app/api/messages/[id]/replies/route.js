import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Message from "@/models/Message";

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    await connectDB();
    const message = await Message.findById(id);
    
    if (!message) {
      return NextResponse.json({ success: false, error: "Message not found" }, { status: 404 });
    }
    
    return NextResponse.json({ success: true, data: message.replies });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  try {
    const { id } = await params;
    await connectDB();
    const body = await request.json();
    const { text } = body;

    if (!text) {
      return NextResponse.json({ success: false, error: "Text is required" }, { status: 400 });
    }

    const message = await Message.findByIdAndUpdate(
      id,
      {
        $push: { replies: { reply: text, createdAt: new Date() } },
        status: 'replied'
      },
      { new: true }
    );

    if (!message) {
      return NextResponse.json({ success: false, error: "Message not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: message });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}