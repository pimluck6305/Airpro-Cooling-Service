import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Product from "@/models/Product";

export async function GET(request) {
  try {
    await connectDB();
    const services = await Product.find({ category: { $in: ['Service', 'บริการ'] } }).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: services });
  } catch (error) {
    console.error('Services API Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();
    
    const service = new Product({
      name: body.name,
      description: body.description,
      price: body.price,
      image: body.image,
      category: 'บริการ',
      stock: body.stock || 0,
      isActive: true
    });
    
    await service.save();
    return NextResponse.json({ success: true, data: service }, { status: 201 });
  } catch (error) {
    console.error('Services API Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
