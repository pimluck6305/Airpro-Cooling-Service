import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Promotion from "@/models/Promotion";

export async function GET(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const promotion = await Promotion.findById(id);
    
    if (!promotion) {
      return NextResponse.json({ success: false, error: 'Promotion not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: promotion });
  } catch (error) {
    console.error('GET Promotion Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await request.json();
    const { code, title, description, image, discountType, discountValue, minSpend, applicableProducts, startDate, endDate, isActive } = body;

    const updateData = {};
    if (code) updateData.code = code;
    if (title) updateData.title = title;
    if (description) updateData.description = description;
    if (image) updateData.image = image;
    if (discountType) updateData.discountType = discountType;
    if (discountValue !== undefined) updateData.discountValue = discountValue;
    if (minSpend !== undefined) updateData.minSpend = minSpend;
    if (applicableProducts) updateData.applicableProducts = applicableProducts;
    if (startDate) updateData.startDate = startDate;
    if (endDate) updateData.endDate = endDate;
    if (isActive !== undefined) updateData.isActive = isActive;

    const promotion = await Promotion.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    );

    return NextResponse.json({ success: true, data: promotion });
  } catch (error) {
    console.error('PUT Promotion Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    await Promotion.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: 'Promotion deleted' });
  } catch (error) {
    console.error('DELETE Promotion Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
