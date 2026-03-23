import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Order from "@/models/Order";
import Invoice from "@/models/Invoice";
import Settings from "@/models/Settings";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { verifySlipFromImage, isSlipVerified, extractSlipData, getSlipStatusMessage } from "@/lib/slip2go";

// Generate invoice number
async function generateInvoiceNumber() {
  const settings = await Settings.findOne();
  if (!settings) {
    return 'INV-1000';
  }

  const prefix = settings.invoiceSettings?.invoicePrefix || 'INV';
  const currentNumber = (settings.invoiceSettings?.invoiceCurrentNumber || 1000) + 1;
  
  // Update the current number
  await Settings.updateOne(
    {},
    { $set: { 'invoiceSettings.invoiceCurrentNumber': currentNumber } }
  );

  return `${prefix}-${currentNumber}`;
}

export async function POST(req) {
    try {
        const formData = await req.formData();
        const file = formData.get("slip");
        const orderId = formData.get("orderId");

        if (!file || !orderId) {
            return NextResponse.json({ error: "กรุณาแนบสลิปและระบุเลขคำสั่งซื้อ" }, { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const ext = file.name.split(".").pop();
        const fileName = `slip_${orderId}_${Date.now()}.${ext}`;

        const uploadDir = path.join(process.cwd(), "public/uploads/slips");
        await mkdir(uploadDir, { recursive: true });
        await writeFile(path.join(uploadDir, fileName), buffer);

        const slipPath = `/uploads/slips/${fileName}`;

        await connectDB();

        // ดึงข้อมูล order เพื่อเอายอดเงินไปชนกับสลิป
        const orderForCheck = await Order.findById(orderId);
        if (!orderForCheck) {
            return NextResponse.json({ error: "ไม่พบคำสั่งซื้อ" }, { status: 404 });
        }

        // ตรวจสอบสลิปผ่าน Slip2Go API พร้อมชนยอดเงิน
        let slipVerified = false;
        let slipData = null;
        let slipError = null;

        try {
            const slipResponse = await verifySlipFromImage(buffer, {
                checkDuplicate: true,
                checkAmount: orderForCheck.totalAmount,
            });
            slipVerified = isSlipVerified(slipResponse);
            slipData = extractSlipData(slipResponse);

            if (!slipVerified) {
                slipError = getSlipStatusMessage(slipResponse?.code) || slipResponse?.message || 'สลิปไม่ถูกต้อง';
            }
        } catch (verifyError) {
            console.error('Slip verification error:', verifyError.message);
            slipError = 'ไม่สามารถตรวจสอบสลิปได้ กรุณารอแอดมินตรวจสอบ';
        }

        if (!slipVerified) {
            // สลิปไม่ผ่าน auto verify — บันทึกไว้ให้ admin ตรวจสอบ
            await Order.findByIdAndUpdate(orderId, {
                status: 'pending_verification',
                paymentMethod: 'bank_transfer',
                notes: slipPath,
                slipVerification: {
                    verified: false,
                    error: slipError,
                    checkedAt: new Date(),
                },
            });

            return NextResponse.json({ 
                success: true, 
                message: 'แจ้งชำระเงินเรียบร้อย รอแอดมินตรวจสอบสลิป',
                pendingVerification: true,
            });
        }

        // สลิปผ่าน — ยืนยันการชำระเงิน
        const order = await Order.findByIdAndUpdate(
            orderId,
            {
                status: 'confirmed',
                paymentStatus: 'completed',
                paymentMethod: 'bank_transfer',
                notes: slipPath,
                slipVerification: {
                    verified: true,
                    data: slipData,
                    checkedAt: new Date(),
                },
            },
            { new: true }
        ).populate('items.productId');

        // Create invoice automatically if requested
        try {
            const invoiceReq = order.invoiceRequest || {};
            if (invoiceReq.issueInvoice || invoiceReq.issueReceipt) {
                const settings = await Settings.findOne();
                const invoiceNumber = await generateInvoiceNumber();

                const subtotal = order.totalAmount;
                const taxRate = settings?.invoiceSettings?.taxRate || 0;
                const taxAmount = (subtotal * taxRate) / 100;
                const totalAmount = subtotal + taxAmount;

                // Use invoice request data if available, fallback to shipping address
                const customerName = invoiceReq.customerName || order.shippingAddress?.name || 'ลูกค้า';
                const customerEmail = invoiceReq.customerEmail || order.shippingAddress?.email || '';
                const customerPhone = invoiceReq.customerPhone || order.shippingAddress?.phone || '';
                const customerAddress = invoiceReq.customerAddress || order.shippingAddress?.address || '';
                const customerTaxId = invoiceReq.customerTaxId || '';

                const invoice = new Invoice({
                    orderId: order._id,
                    invoiceNumber,
                    userId: order.userId,
                    customerName,
                    customerEmail,
                    customerPhone,
                    customerAddress,
                    customerTaxId,
                    documentType: invoiceReq.issueInvoice ? 'invoice' : 'receipt',
                    items: order.items.map(item => ({
                        productId: item.productId?._id,
                        name: item.name,
                        quantity: item.quantity,
                        price: item.price,
                        discount: item.discount || 0,
                        total: item.price * item.quantity - (item.discount || 0),
                    })),
                    subtotal,
                    taxRate,
                    taxAmount,
                    totalAmount,
                    invoiceHeader: {
                        storeName: settings?.invoiceSettings?.storeName || settings?.storeName || 'Airpro',
                        storeAddress: settings?.invoiceSettings?.storeAddress || settings?.storeAddress || '',
                        storePhone: settings?.invoiceSettings?.storePhone || settings?.storePhone || '',
                        storeEmail: settings?.invoiceSettings?.storeEmail || settings?.storeEmail || '',
                        storeTaxId: settings?.invoiceSettings?.storeTaxId || '',
                        logoUrl: settings?.invoiceSettings?.logoUrl || '',
                    },
                    status: 'issued'
                });

                await invoice.save();
            }
        } catch (invoiceError) {
            console.error('Error creating invoice:', invoiceError);
        }

        return NextResponse.json({ success: true, message: "ตรวจสอบสลิปสำเร็จ แจ้งชำระเงินเรียบร้อย" });

    } catch (error) {
        console.error("Upload Error:", error);
        return NextResponse.json({ error: "เกิดข้อผิดพลาดในการอัปโหลด" }, { status: 500 });
    }
}