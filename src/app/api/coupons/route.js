import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Promotion from "@/models/Promotion";
import User from "@/models/User";
import CouponUsage from "@/models/CouponUsage";

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json([], { status: 200 });
    }

    // Use raw MongoDB query
    const userCollection = mongoose.connection.collection('users');
    const user = await userCollection.findOne({ _id: new mongoose.Types.ObjectId(userId) });
    
    if (!user || !user.collectedPromotions || user.collectedPromotions.length === 0) {
      return NextResponse.json([], { status: 200 });
    }

    // Get promotions by IDs
    const promotions = await Promotion.find({
      _id: { $in: user.collectedPromotions }
    });

    // Get used coupons for this user
    const usedCoupons = await CouponUsage.find({ userId: new mongoose.Types.ObjectId(userId) });
    const usedCouponIds = new Set(usedCoupons.map(c => c.promotionId.toString()));

    // Map promotions to coupon format
    const coupons = promotions.map((promo) => {
      const now = new Date();
      const isExpired = promo.endDate && new Date(promo.endDate) < now;
      const isUsed = usedCouponIds.has(promo._id.toString());
      
      return {
        id: promo._id.toString(),
        code: promo.code || promo.title,
        title: promo.title,
        discount: `${promo.discountValue}${promo.discountType === 'percentage' ? '%' : '฿'}`,
        minSpend: promo.minSpend ? `ขั้นต่ำ ฿${promo.minSpend}` : 'ไม่มีเงื่อนไข',
        expiry: promo.endDate,
        status: isUsed ? 'used' : (isExpired ? 'expired' : 'active')
      };
    });

    return NextResponse.json(coupons, { status: 200 });

  } catch (error) {
    console.error("Get Coupons Error:", error);
    return NextResponse.json([], { status: 500 });
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();
    
    // Check if this is a promotion collection request
    if (body.promoId) {
      // Validate ObjectId
      if (!body.promoId.match(/^[0-9a-fA-F]{24}$/)) {
        return NextResponse.json({ error: "Invalid promotion ID" }, { status: 400 });
      }

      const promotion = await Promotion.findById(body.promoId);
      if (!promotion) {
        return NextResponse.json({ error: "Promotion not found" }, { status: 404 });
      }

      // ตรวจสอบว่า promotion ยังใช้ได้หรือไม่
      if (!promotion.isActive) {
        return NextResponse.json({ error: "Promotion is not active" }, { status: 400 });
      }

      const now = new Date();
      if (promotion.startDate && now < new Date(promotion.startDate)) {
        return NextResponse.json({ error: "Promotion has not started yet" }, { status: 400 });
      }

      if (promotion.endDate && now > new Date(promotion.endDate)) {
        return NextResponse.json({ error: "Promotion has expired" }, { status: 400 });
      }

      // Add promotion to user's collected promotions
      const result = await User.updateOne(
        { _id: body.userId },
        {
          $push: { collectedPromotions: body.promoId }
        }
      );

      if (result.matchedCount === 0) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      return NextResponse.json({ success: true, message: "Promotion collected" });
    }

    // Original coupon creation logic
    const Coupon = require("@/models/Coupon").default;
    const coupon = new Coupon({
      code: body.code.toUpperCase(),
      discountType: body.discountType,
      discountValue: body.discountValue,
      maxUses: body.maxUses,
      minOrderAmount: body.minOrderAmount || 0,
      expiryDate: body.expiryDate,
      isActive: true
    });
    
    await coupon.save();
    return NextResponse.json({ success: true, data: coupon }, { status: 201 });
  } catch (error) {
    console.error("Post Coupons Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
