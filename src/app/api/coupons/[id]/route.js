import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Coupon from "@/models/Coupon";

export async function GET(request, { params }) {
  try {
    await connectDB();
    const coupon = await Coupon.findById(params.id);
    
    if (!coupon) {
      return NextResponse.json({ success: false, error: 'Coupon not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: coupon });
  } catch (error) {
    console.error('GET Coupon Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    await connectDB();
    const body = await request.json();
    const { code, discountType, discountValue, maxUses, minOrderAmount, expiryDate, isActive } = body;

    const updateData = {};
    if (code) updateData.code = code;
    if (discountType) updateData.discountType = discountType;
    if (discountValue !== undefined) updateData.discountValue = discountValue;
    if (maxUses !== undefined) updateData.maxUses = maxUses;
    if (minOrderAmount !== undefined) updateData.minOrderAmount = minOrderAmount;
    if (expiryDate) updateData.expiryDate = expiryDate;
    if (isActive !== undefined) updateData.isActive = isActive;

    const coupon = await Coupon.findByIdAndUpdate(
      params.id,
      updateData,
      { new: true }
    );

    return NextResponse.json({ success: true, data: coupon });
  } catch (error) {
    console.error('PUT Coupon Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    await connectDB();
    await Coupon.findByIdAndDelete(params.id);
    return NextResponse.json({ success: true, message: 'Coupon deleted' });
  } catch (error) {
    console.error('DELETE Coupon Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
