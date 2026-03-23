import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";

export async function GET(req) {
    try {
        const { searchParams } = new URL(req.url);
        const userId = searchParams.get("userId");

        if (!userId) return NextResponse.json([], { status: 200 });

        await connectDB();

        const orders = await Order.find({ userId })
            .populate('items.productId')
            .sort({ createdAt: -1 });

        if (orders.length === 0) return NextResponse.json([]);

        const result = orders.map(order => ({
            _id: order._id.toString(),
            id: order._id.toString(),
            totalAmount: order.totalAmount,
            total: order.totalAmount,
            status: order.status,
            createdAt: order.createdAt,
            shippingAddress: {
                address: order.shippingAddress?.address,
                phone: order.shippingAddress?.phone,
            },
            address: order.shippingAddress?.address,
            phone: order.shippingAddress?.phone,
            items: order.items.map(item => ({
                id: item.productId?._id?.toString(),
                name: item.productId?.name,
                quantity: item.quantity,
                price: item.price,
                image: item.productId?.image,
            })),
        }));

        return NextResponse.json(result);

    } catch (error) {
        console.error("My Orders API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}