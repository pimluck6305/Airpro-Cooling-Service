import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Product from "@/models/Product";
import Order from "@/models/Order";
import Cart from "@/models/Cart";
import Promotion from "@/models/Promotion";
import CouponUsage from "@/models/CouponUsage";
import mongoose from "mongoose";

export async function POST(req) {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const body = await req.json();
        const { 
            userId, total, items, address, phone, couponId,
            issueInvoice, issueReceipt,
            invoiceCustomerName, invoiceCustomerEmail, 
            invoiceCustomerPhone, invoiceCustomerAddress, invoiceCustomerTaxId
        } = body;

        if (!userId || !items || items.length === 0) {
            return NextResponse.json({ error: "ข้อมูลไม่ครบถ้วน" }, { status: 400 });
        }

        await connectDB();

        // Check and update stock for all items
        for (const item of items) {
            const product = await Product.findById(item.id).session(session);

            if (!product) {
                await session.abortTransaction();
                await Cart.updateOne(
                    { userId, 'items.productId': item.id },
                    { $pull: { items: { productId: item.id } } }
                );
                return NextResponse.json({ 
                    error: `สินค้าบางรายการ (ID: ${item.id}) ไม่สามารถจำหน่ายได้ ระบบได้ลบออกจากตะกร้าแล้ว กรุณากดชำระเงินอีกครั้ง` 
                }, { status: 400 });
            }

            if (product.stock < item.quantity) {
                await session.abortTransaction();
                throw new Error(`สินค้า "${product.name}" มีไม่พอ (เหลือ ${product.stock} ชิ้น)`);
            }

            // Update stock
            await Product.findByIdAndUpdate(
                item.id,
                { $inc: { stock: -item.quantity } },
                { session }
            );
        }

        // Create order
        const orderItems = items.map(item => ({
            productId: item.id,
            name: item.name,
            quantity: item.quantity,
            price: item.sale_price && item.sale_price > 0 ? item.sale_price : item.price,
            originalPrice: item.price,
            discount: item.sale_price && item.sale_price > 0 ? item.price - item.sale_price : 0,
            discountType: item.sale_price && item.sale_price > 0 ? 'fixed' : null,
        }));

        const order = new Order({
            userId,
            items: orderItems,
            totalAmount: total,
            shippingAddress: {
                phone,
                address
            },
            couponCode: couponId || null,
            invoiceRequest: {
                issueInvoice: issueInvoice || false,
                issueReceipt: issueReceipt || false,
                customerName: invoiceCustomerName || '',
                customerEmail: invoiceCustomerEmail || '',
                customerPhone: invoiceCustomerPhone || '',
                customerAddress: invoiceCustomerAddress || '',
                customerTaxId: invoiceCustomerTaxId || '',
            },
            status: 'pending',
            paymentStatus: 'pending'
        });

        await order.save({ session });

        // Record coupon usage if coupon is used
        if (couponId) {
            try {
                const promotion = await Promotion.findById(couponId).session(session);
                if (promotion) {
                    // Calculate discount amount
                    const subtotal = items.reduce((sum, item) => sum + ((item.sale_price || item.price) * item.quantity), 0);
                    let discountAmount = 0;
                    if (promotion.discountType === 'percentage') {
                        discountAmount = subtotal * (promotion.discountValue / 100);
                    } else {
                        discountAmount = promotion.discountValue;
                    }
                    if (discountAmount > subtotal) discountAmount = subtotal;

                    const couponUsage = new CouponUsage({
                        userId,
                        promotionId: couponId,
                        code: promotion.code || promotion.title || 'COUPON',
                        orderId: order._id,
                        discountAmount: discountAmount,
                    });

                    await couponUsage.save({ session });
                } else {
                    console.warn(`Promotion not found for ID: ${couponId}`);
                }
            } catch (couponError) {
                console.error('Error recording coupon usage:', couponError);
                // Don't fail the entire checkout if coupon recording fails
            }
        }

        // Clear cart
        await Cart.updateOne(
            { userId },
            { $set: { items: [] } },
            { session }
        );

        await session.commitTransaction();
        session.endSession();

        return NextResponse.json({ success: true, orderId: order._id });

    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        console.error("Checkout Error:", error.message);
        return NextResponse.json({ error: error.message }, { status: 400 });
    }
}