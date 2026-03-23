import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import CouponUsage from "@/models/CouponUsage";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json([], { status: 200 });
    }

    await connectDB();

    const usage = await CouponUsage.find({ userId })
      .populate('promotionId')
      .populate('orderId')
      .sort({ usedAt: -1 });

    const result = usage.map(item => ({
      _id: item._id.toString(),
      code: item.code,
      discountAmount: item.discountAmount,
      usedAt: item.usedAt,
      orderId: item.orderId?._id?.toString(),
      promotionId: item.promotionId?._id?.toString(),
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error("Coupon Usage API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();

    const usage = new CouponUsage({
      userId: body.userId,
      promotionId: body.promotionId,
      code: body.code,
      orderId: body.orderId,
      discountAmount: body.discountAmount,
    });

    await usage.save();
    return NextResponse.json({ success: true, data: usage }, { status: 201 });
  } catch (error) {
    console.error("Coupon Usage POST Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
