import { NextResponse } from 'next/server';
import { verifySlipFromImage, isSlipVerified, extractSlipData, getSlipStatusMessage } from '@/lib/slip2go';
import connectDB from '@/lib/mongodb';
import Order from '@/models/Order';
import { readFile } from 'fs/promises';
import path from 'path';

export async function POST(req) {
  try {
    const body = await req.json();
    const { orderId, slipUrl, checkAmount } = body;

    if (!orderId) {
      return NextResponse.json({ success: false, error: 'กรุณาระบุเลขคำสั่งซื้อ' }, { status: 400 });
    }

    await connectDB();

    // ดึงข้อมูล order
    const order = await Order.findById(orderId);
    if (!order) {
      return NextResponse.json({ success: false, error: 'ไม่พบคำสั่งซื้อ' }, { status: 404 });
    }

    // อ่านไฟล์สลิปจาก local storage
    const slipPath = slipUrl || order.notes;
    if (!slipPath || !slipPath.startsWith('/uploads/slips/')) {
      return NextResponse.json({ success: false, error: 'ไม่พบสลิปการโอนเงิน' }, { status: 400 });
    }

    const filePath = path.join(process.cwd(), 'public', slipPath);
    let imageBuffer;
    try {
      imageBuffer = await readFile(filePath);
    } catch {
      return NextResponse.json({ success: false, error: 'ไม่พบไฟล์สลิป กรุณาให้ลูกค้าอัปโหลดใหม่' }, { status: 404 });
    }

    // เรียก Slip2Go API ตรวจสอบ
    const checkCondition = {
      checkDuplicate: true,
    };

    // ตรวจสอบยอดเงินถ้าระบุ
    if (checkAmount || order.totalAmount) {
      checkCondition.checkAmount = checkAmount || order.totalAmount;
    }

    const slip2goResponse = await verifySlipFromImage(imageBuffer, checkCondition);
    const verified = isSlipVerified(slip2goResponse);
    const slipData = extractSlipData(slip2goResponse);

    if (verified && slipData) {
      // อัปเดต order status
      await Order.findByIdAndUpdate(orderId, {
        status: 'confirmed',
        paymentStatus: 'completed',
        slipVerification: {
          verified: true,
          verifiedAt: new Date(),
          transRef: slipData.transRef,
          amount: slipData.amount,
          senderName: slipData.senderName,
          receiverName: slipData.receiverName,
          referenceId: slipData.referenceId,
        },
      });

      return NextResponse.json({
        success: true,
        verified: true,
        message: 'ตรวจสอบสลิปสำเร็จ',
        data: slipData,
      });
    } else {
      return NextResponse.json({
        success: true,
        verified: false,
        message: getSlipStatusMessage(slip2goResponse?.code) || slip2goResponse?.message || 'ตรวจสอบสลิปไม่สำเร็จ',
        code: slip2goResponse?.code,
        data: slip2goResponse,
      });
    }
  } catch (error) {
    console.error('Verify Slip Error:', error.message);

    // ถ้า Slip2Go API key ไม่ได้ตั้งค่า
    if (error.message?.includes('SLIP2GO_SECRET_KEY')) {
      return NextResponse.json({
        success: false,
        error: 'ยังไม่ได้ตั้งค่า SLIP2GO_SECRET_KEY ใน .env.local',
      }, { status: 500 });
    }

    // ถ้า Slip2Go API ตอบ error
    if (error.response) {
      const errorData = error.response.data;
      console.error('Slip2Go API Error Response:', JSON.stringify(errorData, null, 2));
      return NextResponse.json({
        success: false,
        verified: false,
        error: errorData?.message || `Slip2Go API Error (${error.response.status})`,
        details: errorData,
        statusCode: error.response.status,
      }, { status: 200 });
    }

    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
