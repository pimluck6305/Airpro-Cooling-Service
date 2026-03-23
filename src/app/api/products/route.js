import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Product from "@/models/Product";

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const isAdmin = searchParams.get("admin") === "true";

    let query = {};
    if (!isAdmin) {
      query.isActive = true;
      query.category = { $nin: ['Service', 'บริการ'] };
    }
    if (category) query.category = category;
    
    const products = await Product.find(query).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: products });
  } catch (error) {
    console.error('Products API Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();
    
    const product = new Product({
      name: body.name,
      description: body.description,
      price: body.price,
      image: body.image,
      category: body.category,
      stock: body.stock || 0,
      isActive: true
    });
    
    await product.save();
    return NextResponse.json({ success: true, data: product }, { status: 201 });
  } catch (error) {
    console.error('Products API Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
