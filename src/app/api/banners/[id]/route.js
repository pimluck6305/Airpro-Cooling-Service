import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Banner from "@/models/Banner";

export async function GET(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const banner = await Banner.findById(id);
    
    if (!banner) {
      return NextResponse.json({ success: false, error: 'Banner not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: banner });
  } catch (error) {
    console.error('GET Banner Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await request.json();
    const { title, image, link, position, isActive } = body;

    const updateData = {};
    if (title) updateData.title = title;
    if (image) updateData.image = image;
    if (link) updateData.link = link;
    if (position !== undefined) updateData.position = position;
    if (isActive !== undefined) updateData.isActive = isActive;

    const banner = await Banner.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    );

    return NextResponse.json({ success: true, data: banner });
  } catch (error) {
    console.error('PUT Banner Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    await Banner.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: 'Banner deleted' });
  } catch (error) {
    console.error('DELETE Banner Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
