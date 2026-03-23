import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Banner from "@/models/Banner";

export async function GET() {
  try {
    await connectDB();
    const banners = await Banner.find({ isActive: true }).sort({ position: 1 });
    return NextResponse.json({ success: true, data: banners });
  } catch (error) {
    console.error('Banners API Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();
    
    const banner = new Banner({
      title: body.title,
      image: body.image,
      position: body.position || 0,
      isActive: true
    });
    
    await banner.save();
    return NextResponse.json({ success: true, data: banner }, { status: 201 });
  } catch (error) {
    console.error('Banners API Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
