import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Promotion from "@/models/Promotion";

export async function GET(request) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const isAdmin = searchParams.get('admin') === 'true';
    
    let query = {};
    if (!isAdmin) {
      query = { isActive: true };
    }
    
    const promotions = await Promotion.find(query).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: promotions });
  } catch (error) {
    console.error('Promotions API Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();
    
    const promotion = new Promotion({
      title: body.title,
      description: body.description,
      image: body.image,
      discountType: body.discountType,
      discountValue: body.discountValue,
      applicableProducts: body.applicableProducts || [],
      startDate: body.startDate,
      endDate: body.endDate,
      isActive: true
    });
    
    await promotion.save();
    return NextResponse.json({ success: true, data: promotion }, { status: 201 });
  } catch (error) {
    console.error('Promotions API Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
