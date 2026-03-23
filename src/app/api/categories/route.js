import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Category from "@/models/Category";

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const active = searchParams.get("active");

    let query = {};
    if (active === "true") {
      query.isActive = true;
    }

    const categories = await Category.find(query).sort({ position: 1, createdAt: -1 });
    return NextResponse.json({ success: true, data: categories });
  } catch (error) {
    console.error("Categories API Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();

    const category = new Category({
      name: body.name,
      description: body.description,
      image: body.image,
      isActive: body.isActive !== false,
      position: body.position || 0,
    });

    await category.save();
    return NextResponse.json({ success: true, data: category }, { status: 201 });
  } catch (error) {
    console.error("Categories API Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
