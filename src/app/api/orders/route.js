import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Order from "@/models/Order";
import User from "@/models/User";
import Product from "@/models/Product";

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const orderId = searchParams.get("orderId");

    // ดึง order เดียวตาม orderId
    if (orderId) {
      const order = await Order.findById(orderId).populate('userId').populate('items.productId');
      if (!order) {
        return NextResponse.json({ success: false, error: 'ไม่พบคำสั่งซื้อ' }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: order });
    }

    let query = {};
    if (userId) query.userId = userId;

    const orders = await Order.find(query).sort({ createdAt: -1 }).populate('userId').populate('items.productId');

    return NextResponse.json({ success: true, data: orders });
  } catch (error) {
    console.error("GET Orders Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();
    
    const order = new Order({
      userId: body.userId,
      items: body.items,
      totalAmount: body.totalAmount,
      paymentMethod: body.paymentMethod,
      shippingAddress: body.shippingAddress,
      couponCode: body.couponCode,
      discount: body.discount || 0,
      notes: body.notes,
    });
    
    await order.save();
    return NextResponse.json({ success: true, data: order }, { status: 201 });
  } catch (error) {
    console.error("POST Orders Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
