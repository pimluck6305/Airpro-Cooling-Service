import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Message from "@/models/Message";

export async function GET(request, { params }) {
  try {
    await connectDB();
    const message = await Message.findById(params.id);
    
    if (!message) {
      return NextResponse.json({ success: false, error: 'Message not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: message });
  } catch (error) {
    console.error('GET Message Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    await connectDB();
    const body = await request.json();
    const { status, conversationClosed, closedBy, adminNotes } = body;

    const updateData = {};
    if (status) updateData.status = status;
    if (conversationClosed !== undefined) updateData.conversationClosed = conversationClosed;
    if (closedBy) updateData.closedBy = closedBy;
    if (adminNotes) updateData.adminNotes = adminNotes;

    const message = await Message.findByIdAndUpdate(
      params.id,
      updateData,
      { new: true }
    );

    return NextResponse.json({ success: true, data: message });
  } catch (error) {
    console.error('PUT Message Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    await connectDB();
    await Message.findByIdAndDelete(params.id);
    return NextResponse.json({ success: true, message: 'Message deleted' });
  } catch (error) {
    console.error('DELETE Message Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
