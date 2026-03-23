import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Coupon from "@/models/Coupon";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) return NextResponse.json([], { status: 200 });

    await connectDB();

    const coupons = await Coupon.find({
      isActive: true,
      expiryDate: { $gte: new Date() }
    }).sort({ discountValue: -1 });

    const userCoupons = coupons.map(coupon => {
      const isUsed = coupon.usedBy.some(use => use.userId.toString() === userId);
      return {
        id: coupon._id.toString(),
        code: coupon.code,
        description: `ลด ${coupon.discountType === 'percentage' ? coupon.discountValue + '%' : '฿' + coupon.discountValue}`,
        discount_type: coupon.discountType === 'percentage' ? 'PERCENT' : 'FIXED',
        discount_value: coupon.discountValue,
        end_date: coupon.expiryDate,
        is_used: isUsed ? 1 : 0,
        user_coupon_id: coupon._id.toString()
      };
    });

    return NextResponse.json(userCoupons);

  } catch (error) {
    console.error("Fetch coupons error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}