import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import ReturnRequest from "@/models/ReturnRequest";
import Order from "@/models/Order";

// Generate return number
async function generateReturnNumber() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  
  const count = await ReturnRequest.countDocuments({
    createdAt: {
      $gte: new Date(year, today.getMonth(), today.getDate()),
      $lt: new Date(year, today.getMonth(), today.getDate() + 1),
    },
  });

  return `RET-${year}${month}${day}-${String(count + 1).padStart(4, '0')}`;
}

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const returnId = searchParams.get("returnId");
    const orderId = searchParams.get("orderId");
    const userId = searchParams.get("userId");

    if (returnId) {
      const returnRequest = await ReturnRequest.findById(returnId).populate('userId', 'name email phone');
      return NextResponse.json({ success: true, data: returnRequest });
    }

    if (orderId) {
      const returnRequest = await ReturnRequest.findOne({ orderId }).populate('userId', 'name email phone');
      return NextResponse.json({ success: true, data: returnRequest });
    }

    if (userId) {
      const returnRequests = await ReturnRequest.find({ userId }).populate('userId', 'name email phone').sort({ createdAt: -1 });
      return NextResponse.json({ success: true, data: returnRequests });
    }

    const returnRequests = await ReturnRequest.find().populate('userId', 'name email phone').sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: returnRequests });
  } catch (error) {
    console.error('GET Returns Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();
    const { orderId, userId, items, reason, reasonDescription, images, refundMethod, bankAccountName, bankAccountNumber, bankName } = body;

    if (!orderId || !userId || !items || items.length === 0 || !reason) {
      return NextResponse.json({ success: false, error: 'กรุณากรอกข้อมูลให้ครบถ้วน' }, { status: 400 });
    }

    // ตรวจสอบว่ามีคำขอคืนสินค้าอยู่แล้วหรือไม่
    const existing = await ReturnRequest.findOne({ orderId });
    if (existing) {
      return NextResponse.json({ success: false, error: 'มีคำขอคืนสินค้าสำหรับคำสั่งซื้อนี้แล้ว' }, { status: 400 });
    }

    // ตรวจสอบคำสั่งซื้อ
    const order = await Order.findById(orderId);
    if (!order) {
      return NextResponse.json({ success: false, error: 'ไม่พบคำสั่งซื้อ' }, { status: 404 });
    }

    // ตรวจสอบระยะเวลา 7 วัน
    const orderDate = new Date(order.createdAt);
    const now = new Date();
    const daysDiff = Math.floor((now - orderDate) / (1000 * 60 * 60 * 24));
    if (daysDiff > 7) {
      return NextResponse.json({ success: false, error: 'ระยะเวลาการขอคืนสินค้าสิ้นสุดแล้ว (เกินกำหนด 7 วัน)' }, { status: 400 });
    }

    const returnNumber = await generateReturnNumber();
    const refundAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const claimDeadline = new Date(orderDate);
    claimDeadline.setDate(claimDeadline.getDate() + 7);

    const returnRequest = await ReturnRequest.create({
      orderId,
      userId,
      returnNumber,
      items,
      reason,
      reasonDescription,
      images: images || [],
      refundAmount,
      refundMethod: refundMethod || 'original_payment',
      bankAccountName,
      bankAccountNumber,
      bankName,
      claimDeadline,
    });

    return NextResponse.json({ success: true, data: returnRequest }, { status: 201 });
  } catch (error) {
    console.error('POST Return Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    await connectDB();
    const body = await request.json();
    const { returnId, status, adminNotes, rejectionReason, refundTransactionId } = body;

    const updateData = { status };
    if (adminNotes) updateData.adminNotes = adminNotes;
    if (rejectionReason) updateData.rejectionReason = rejectionReason;
    if (refundTransactionId) updateData.refundTransactionId = refundTransactionId;

    // Set status dates
    if (status === 'approved') {
      updateData.approvedDate = new Date();
    } else if (status === 'rejected') {
      updateData.rejectedDate = new Date();
    } else if (status === 'shipped') {
      updateData.shippedDate = new Date();
    } else if (status === 'received') {
      updateData.receivedDate = new Date();
    } else if (status === 'refunded') {
      updateData.refundedDate = new Date();
    }

    const returnRequest = await ReturnRequest.findByIdAndUpdate(
      returnId,
      updateData,
      { new: true }
    );

    return NextResponse.json({ success: true, data: returnRequest });
  } catch (error) {
    console.error('PUT Return Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
